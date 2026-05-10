const router = require('express').Router();
const { run, get, all } = require('../database/db');
const { auth, adminOnly } = require('../middleware/auth');
router.use(auth, adminOnly);

router.get('/stats', async (req, res) => {
  try {
    const users = await get('SELECT COUNT(*) as c FROM users WHERE role != "admin"');
    const contacts = await get('SELECT COUNT(*) as c FROM contacts');
    const deals = await get('SELECT COUNT(*) as c, COALESCE(SUM(value),0) as rev FROM deals WHERE stage="closed_won"');
    const pipeline = await get('SELECT COALESCE(SUM(value),0) as total FROM deals WHERE stage NOT IN ("closed_won","closed_lost")');
    const tasks = await get('SELECT COUNT(*) as c FROM tasks WHERE status="pending"');
    const activities = await all('SELECT a.*, u.name as user_name FROM activities a LEFT JOIN users u ON a.user_id=u.id ORDER BY a.created_at DESC LIMIT 15');
    const topReps = await all(`SELECT u.name, u.department, COUNT(d.id) as deals, COALESCE(SUM(d.value),0) as revenue FROM users u LEFT JOIN deals d ON d.owner_id=u.id AND d.stage='closed_won' WHERE u.role!='admin' GROUP BY u.id ORDER BY revenue DESC`);
    res.json({ users: users.c, contacts: contacts.c, closed: deals.c, revenue: deals.rev, pipeline: pipeline.total, pendingTasks: tasks.c, activities, topReps });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/users', async (req, res) => {
  try { res.json(await all('SELECT id,name,email,role,department,phone,created_at FROM users ORDER BY created_at DESC')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/contacts', async (req, res) => {
  try { res.json(await all('SELECT c.*, u.name as owner FROM contacts c LEFT JOIN users u ON c.owner_id=u.id ORDER BY c.created_at DESC')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/deals', async (req, res) => {
  try { res.json(await all('SELECT d.*, c.name as contact_name, c.company, u.name as owner FROM deals d LEFT JOIN contacts c ON d.contact_id=c.id LEFT JOIN users u ON d.owner_id=u.id ORDER BY d.value DESC')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/users/:id', async (req, res) => {
  try { await run('DELETE FROM users WHERE id=? AND role!="admin"', [req.params.id]); res.json({ success: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
