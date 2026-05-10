const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { run, get, all } = require('../database/db');
const { auth } = require('../middleware/auth');
const SECRET = process.env.JWT_SECRET || 'nexuscrm_ultra_secret_2024';

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    const existing = await get('SELECT id FROM users WHERE email=?', [email]);
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const r = await run('INSERT INTO users (name,email,password,department) VALUES (?,?,?,?)', [name, email, hashed, department || 'Sales']);
    const user = { id: r.lastID, name, email, role: 'sales', department: department || 'Sales' };
    const token = jwt.sign(user, SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await get('SELECT * FROM users WHERE email=?', [email]);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const payload = { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department };
    const token = jwt.sign(payload, SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: payload });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await get('SELECT id,name,email,role,department,phone,created_at FROM users WHERE id=?', [req.user.id]);
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/me', auth, async (req, res) => {
  try {
    const { name, phone, department } = req.body;
    await run('UPDATE users SET name=?,phone=?,department=? WHERE id=?', [name, phone, department, req.user.id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
