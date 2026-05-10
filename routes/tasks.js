const router = require('express').Router();
const { run, get, all } = require('../database/db');
const { auth } = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { status, priority, type } = req.query;
    let sql = `SELECT t.*, c.name as contact_name, d.title as deal_title, u.name as owner_name
      FROM tasks t LEFT JOIN contacts c ON t.contact_id=c.id LEFT JOIN deals d ON t.deal_id=d.id
      LEFT JOIN users u ON t.owner_id=u.id WHERE 1=1`;
    const p = [];
    if (status) { sql += ' AND t.status=?'; p.push(status); }
    if (priority) { sql += ' AND t.priority=?'; p.push(priority); }
    if (type) { sql += ' AND t.type=?'; p.push(type); }
    sql += ' ORDER BY t.due_date ASC';
    res.json(await all(sql, p));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, contact_id, deal_id, due_date, priority, type } = req.body;
    const r = await run(`INSERT INTO tasks (title,description,owner_id,contact_id,deal_id,due_date,priority,type) VALUES (?,?,?,?,?,?,?,?)`,
      [title, description, req.user.id, contact_id||null, deal_id||null, due_date, priority||'medium', type||'task']);
    res.json({ success: true, id: r.lastID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id/status', async (req, res) => {
  try {
    await run('UPDATE tasks SET status=? WHERE id=?', [req.body.status, req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try { await run('DELETE FROM tasks WHERE id=?', [req.params.id]); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
