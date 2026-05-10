const router = require('express').Router();
const { run, get, all } = require('../database/db');
const { auth } = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { status, search, priority } = req.query;
    let sql = `SELECT c.*, u.name as owner_name FROM contacts c LEFT JOIN users u ON c.owner_id=u.id WHERE 1=1`;
    const p = [];
    if (status) { sql += ' AND c.status=?'; p.push(status); }
    if (priority) { sql += ' AND c.priority=?'; p.push(priority); }
    if (search) { sql += ' AND (c.name LIKE ? OR c.email LIKE ? OR c.company LIKE ?)'; p.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    sql += ' ORDER BY c.created_at DESC';
    res.json(await all(sql, p));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/stats', async (req, res) => {
  try {
    const total = await get('SELECT COUNT(*) as c FROM contacts');
    const byStatus = await all('SELECT status, COUNT(*) as count FROM contacts GROUP BY status');
    const bySource = await all('SELECT source, COUNT(*) as count FROM contacts GROUP BY source');
    res.json({ total: total.c, byStatus, bySource });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const contact = await get(`SELECT c.*, u.name as owner_name FROM contacts c LEFT JOIN users u ON c.owner_id=u.id WHERE c.id=?`, [req.params.id]);
    if (!contact) return res.status(404).json({ error: 'Not found' });
    const deals = await all('SELECT d.*, u.name as owner_name FROM deals d LEFT JOIN users u ON d.owner_id=u.id WHERE d.contact_id=? ORDER BY d.created_at DESC', [req.params.id]);
    const activities = await all('SELECT a.*, u.name as user_name FROM activities a LEFT JOIN users u ON a.user_id=u.id WHERE a.contact_id=? ORDER BY a.created_at DESC LIMIT 20', [req.params.id]);
    const notes = await all('SELECT n.*, u.name as user_name FROM notes n LEFT JOIN users u ON n.user_id=u.id WHERE n.contact_id=? ORDER BY n.created_at DESC', [req.params.id]);
    res.json({ contact, deals, activities, notes });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, title, status, source, priority, notes, tags } = req.body;
    const r = await run(`INSERT INTO contacts (name,email,phone,company,title,status,source,priority,notes,tags,owner_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [name, email, phone, company, title, status||'lead', source||'manual', priority||'medium', notes, JSON.stringify(tags||[]), req.user.id]);
    await run('INSERT INTO activities (user_id,contact_id,type,title,description) VALUES (?,?,?,?,?)',
      [req.user.id, r.lastID, 'created', 'Contact created', `${name} added to CRM`]);
    res.json({ success: true, id: r.lastID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, email, phone, company, title, status, source, priority, notes, tags } = req.body;
    await run(`UPDATE contacts SET name=?,email=?,phone=?,company=?,title=?,status=?,source=?,priority=?,notes=?,tags=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [name, email, phone, company, title, status, source, priority, notes, JSON.stringify(tags||[]), req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await run('DELETE FROM contacts WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/:id/notes', async (req, res) => {
  try {
    const r = await run('INSERT INTO notes (content,user_id,contact_id) VALUES (?,?,?)', [req.body.content, req.user.id, req.params.id]);
    await run('INSERT INTO activities (user_id,contact_id,type,title) VALUES (?,?,?,?)', [req.user.id, req.params.id, 'note', 'Note added']);
    res.json({ success: true, id: r.lastID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
