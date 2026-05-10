const router = require('express').Router();
const { run, get, all } = require('../database/db');
const { auth } = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { stage, search } = req.query;
    let sql = `SELECT d.*, c.name as contact_name, c.company, u.name as owner_name
      FROM deals d LEFT JOIN contacts c ON d.contact_id=c.id LEFT JOIN users u ON d.owner_id=u.id WHERE 1=1`;
    const p = [];
    if (stage) { sql += ' AND d.stage=?'; p.push(stage); }
    if (search) { sql += ' AND (d.title LIKE ? OR c.name LIKE ? OR c.company LIKE ?)'; p.push(`%${search}%`,`%${search}%`,`%${search}%`); }
    sql += ' ORDER BY d.value DESC';
    res.json(await all(sql, p));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/pipeline', async (req, res) => {
  try {
    const stages = ['prospecting','qualification','proposal','negotiation','closed_won','closed_lost'];
    const pipeline = {};
    for (const stage of stages) {
      const deals = await all(`SELECT d.*, c.name as contact_name, c.company, u.name as owner_name
        FROM deals d LEFT JOIN contacts c ON d.contact_id=c.id LEFT JOIN users u ON d.owner_id=u.id
        WHERE d.stage=? ORDER BY d.value DESC`, [stage]);
      const total = deals.reduce((s, d) => s + d.value, 0);
      pipeline[stage] = { deals, total, count: deals.length };
    }
    res.json(pipeline);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/analytics', async (req, res) => {
  try {
    const totalValue = await get('SELECT COALESCE(SUM(value),0) as total FROM deals WHERE stage="closed_won"');
    const pipeline = await get('SELECT COALESCE(SUM(value),0) as total FROM deals WHERE stage NOT IN ("closed_won","closed_lost")');
    const winRate = await get('SELECT COUNT(*) as won FROM deals WHERE stage="closed_won"');
    const lostRate = await get('SELECT COUNT(*) as lost FROM deals WHERE stage="closed_lost"');
    const byStage = await all('SELECT stage, COUNT(*) as count, COALESCE(SUM(value),0) as total FROM deals GROUP BY stage');
    const byMonth = await all(`SELECT strftime('%Y-%m', created_at) as month, COALESCE(SUM(value),0) as revenue, COUNT(*) as count FROM deals WHERE stage='closed_won' GROUP BY month ORDER BY month DESC LIMIT 6`);
    const topDeals = await all(`SELECT d.*, c.name as contact_name, c.company FROM deals d LEFT JOIN contacts c ON d.contact_id=c.id ORDER BY d.value DESC LIMIT 5`);
    res.json({ totalValue: totalValue.total, pipeline: pipeline.total, winRate: winRate.won, lostRate: lostRate.lost, byStage, byMonth, topDeals });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { title, contact_id, value, stage, probability, expected_close, description, priority } = req.body;
    const r = await run(`INSERT INTO deals (title,contact_id,owner_id,value,stage,probability,expected_close,description,priority) VALUES (?,?,?,?,?,?,?,?,?)`,
      [title, contact_id, req.user.id, value||0, stage||'prospecting', probability||10, expected_close, description, priority||'medium']);
    await run('INSERT INTO activities (user_id,contact_id,deal_id,type,title) VALUES (?,?,?,?,?)',
      [req.user.id, contact_id, r.lastID, 'deal', `Deal created: ${title}`]);
    res.json({ success: true, id: r.lastID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, contact_id, value, stage, probability, expected_close, description, priority } = req.body;
    const old = await get('SELECT stage FROM deals WHERE id=?', [req.params.id]);
    await run(`UPDATE deals SET title=?,contact_id=?,value=?,stage=?,probability=?,expected_close=?,description=?,priority=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [title, contact_id, value, stage, probability, expected_close, description, priority, req.params.id]);
    if (old && old.stage !== stage) {
      await run('INSERT INTO activities (user_id,deal_id,type,title,description) VALUES (?,?,?,?,?)',
        [req.user.id, req.params.id, 'stage_change', 'Stage updated', `Moved from ${old.stage} to ${stage}`]);
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id/stage', async (req, res) => {
  try {
    const { stage } = req.body;
    const prob = { prospecting:10, qualification:25, proposal:50, negotiation:75, closed_won:100, closed_lost:0 };
    await run('UPDATE deals SET stage=?,probability=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [stage, prob[stage]||10, req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM deals WHERE id=?', [req.params.id]); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
