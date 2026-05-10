const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'nexuscrm_ultra_secret_2024';
function auth(req, res, next) {
  const token = (req.headers['authorization'] || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user; next();
  });
}
function adminOnly(req, res, next) {
  if (req.user?.role === 'admin') return next();
  res.status(403).json({ error: 'Admin only' });
}
module.exports = { auth, adminOnly };
