require('dotenv').config({ path: '.env.example' });
const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));
app.use('/api/deals', require('./routes/deals'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/admin', require('./routes/admin'));

const send = f => (req, res) => res.sendFile(path.join(__dirname, 'public', f));
app.get('/', send('index.html'));
app.get('/login', send('login.html'));
app.get('/dashboard', send('dashboard.html'));
app.get('/contacts', send('contacts.html'));
app.get('/deals', send('deals.html'));
app.get('/tasks', send('tasks.html'));
app.get('/admin', send('admin.html'));

app.listen(PORT, () => {
  console.log(`\n🚀 ═══════════════════════════════════════`);
  console.log(`   NEXUSCRM  →  http://localhost:${PORT}`);
  console.log(`   👑 admin@nexuscrm.io  /  Admin@NexusCRM2024`);
  console.log(`   👤 priya@nexuscrm.io  /  Sales@123`);
  console.log(`🚀 ═══════════════════════════════════════\n`);
});
