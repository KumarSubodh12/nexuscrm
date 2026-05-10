require('dotenv').config({ path: require('path').join(__dirname, '../.env.example') });
const { run, get } = require('./db');
const bcrypt = require('bcryptjs');

async function init() {
  console.log('🚀 Initializing NexusCRM Database...');

  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL, role TEXT DEFAULT 'sales',
    avatar TEXT, department TEXT DEFAULT 'Sales',
    phone TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  await run(`CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT, phone TEXT,
    company TEXT, title TEXT, status TEXT DEFAULT 'lead',
    source TEXT DEFAULT 'manual', tags TEXT DEFAULT '[]',
    owner_id INTEGER, avatar TEXT, linkedin TEXT,
    notes TEXT, priority TEXT DEFAULT 'medium',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(owner_id) REFERENCES users(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS deals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, contact_id INTEGER,
    owner_id INTEGER, value REAL DEFAULT 0,
    stage TEXT DEFAULT 'prospecting',
    probability INTEGER DEFAULT 10,
    expected_close DATE, currency TEXT DEFAULT 'INR',
    description TEXT, priority TEXT DEFAULT 'medium',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(contact_id) REFERENCES contacts(id),
    FOREIGN KEY(owner_id) REFERENCES users(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, description TEXT,
    owner_id INTEGER, contact_id INTEGER, deal_id INTEGER,
    due_date DATETIME, priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending', type TEXT DEFAULT 'task',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(owner_id) REFERENCES users(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, contact_id INTEGER, deal_id INTEGER,
    type TEXT, title TEXT, description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL, user_id INTEGER, contact_id INTEGER,
    deal_id INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS targets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER, month TEXT, year INTEGER,
    revenue_target REAL DEFAULT 0, deals_target INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Seed Admin
  const adminPass = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@NexusCRM2024', 10);
  await run(`INSERT OR IGNORE INTO users (name,email,password,role,department) VALUES (?,?,?,?,?)`,
    ['Alex Carter', process.env.ADMIN_EMAIL||'admin@nexuscrm.io', adminPass, 'admin', 'Management']);

  // Seed Sales Reps
  const repPass = await bcrypt.hash('Sales@123', 10);
  const reps = [
    ['Priya Sharma', 'priya@nexuscrm.io', 'Sales', 'Enterprise'],
    ['Rahul Mehta', 'rahul@nexuscrm.io', 'Sales', 'SMB'],
    ['Sneha Gupta', 'sneha@nexuscrm.io', 'Sales', 'Mid-Market'],
  ];
  for (const [name,email,role,dept] of reps) {
    await run(`INSERT OR IGNORE INTO users (name,email,password,role,department) VALUES (?,?,?,?,?)`,
      [name, email, repPass, role, dept]);
  }

  // Seed Contacts
  const contacts = [
    ['Vikram Singh', 'vikram@tatadigital.com', '+91-98765-11111', 'Tata Digital', 'CTO', 'qualified', 'linkedin', 'high'],
    ['Ananya Reddy', 'ananya@infosys.com', '+91-98765-22222', 'Infosys', 'VP Engineering', 'lead', 'conference', 'high'],
    ['Arjun Kapoor', 'arjun@wipro.com', '+91-98765-33333', 'Wipro', 'Director Sales', 'proposal', 'cold_email', 'medium'],
    ['Meera Nair', 'meera@hdfcbank.com', '+91-98765-44444', 'HDFC Bank', 'Head of Digital', 'customer', 'referral', 'high'],
    ['Suresh Kumar', 'suresh@reliance.com', '+91-98765-55555', 'Reliance Jio', 'Product Manager', 'lead', 'website', 'medium'],
    ['Kavya Iyer', 'kavya@byju.com', '+91-98765-66666', 'BYJU\'s', 'CEO', 'qualified', 'linkedin', 'high'],
    ['Rohit Malhotra', 'rohit@paytm.com', '+91-98765-77777', 'Paytm', 'CTO', 'negotiation', 'referral', 'high'],
    ['Divya Patel', 'divya@flipkart.com', '+91-98765-88888', 'Flipkart', 'Head of Tech', 'proposal', 'conference', 'medium'],
    ['Aditya Roy', 'aditya@swiggy.com', '+91-98765-99999', 'Swiggy', 'VP Product', 'lead', 'cold_email', 'low'],
    ['Pooja Sharma', 'pooja@zomato.com', '+91-98765-00001', 'Zomato', 'Director IT', 'customer', 'referral', 'high'],
    ['Kiran Rao', 'kiran@ola.com', '+91-98765-00002', 'Ola Cabs', 'CIO', 'qualified', 'website', 'medium'],
    ['Ravi Shankar', 'ravi@razorpay.com', '+91-98765-00003', 'Razorpay', 'Head of Sales', 'lead', 'linkedin', 'high'],
    ['Nisha Joshi', 'nisha@meesho.com', '+91-98765-00004', 'Meesho', 'CEO', 'proposal', 'conference', 'high'],
    ['Arun Verma', 'arun@myntra.com', '+91-98765-00005', 'Myntra', 'VP Engineering', 'negotiation', 'referral', 'medium'],
    ['Sana Khan', 'sana@nykaa.com', '+91-98765-00006', 'Nykaa', 'CTO', 'qualified', 'linkedin', 'high'],
  ];
  for (let i = 0; i < contacts.length; i++) {
    const [name,email,phone,company,title,status,source,priority] = contacts[i];
    await run(`INSERT OR IGNORE INTO contacts (name,email,phone,company,title,status,source,priority,owner_id,tags) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [name,email,phone,company,title,status,source,priority,(i%3)+2, JSON.stringify([company.split(' ')[0], status])]);
  }

  // Seed Deals
  const stages = ['prospecting','qualification','proposal','negotiation','closed_won','closed_lost'];
  const deals = [
    ['Enterprise CRM License — Tata', 1, 2, 4500000, 'qualification', 60, '2024-03-31', 'high'],
    ['Infosys Analytics Suite', 2, 3, 2800000, 'proposal', 40, '2024-02-28', 'high'],
    ['Wipro Cloud Migration', 3, 2, 1200000, 'prospecting', 20, '2024-04-15', 'medium'],
    ['HDFC Digital Transformation', 4, 4, 8900000, 'closed_won', 100, '2024-01-31', 'high'],
    ['Reliance Data Platform', 5, 2, 3400000, 'qualification', 50, '2024-03-20', 'medium'],
    ['BYJU\'s EdTech Integration', 6, 3, 1800000, 'negotiation', 80, '2024-02-15', 'high'],
    ['Paytm FinTech API Suite', 7, 4, 5600000, 'proposal', 45, '2024-03-10', 'high'],
    ['Flipkart Logistics Module', 8, 2, 2100000, 'prospecting', 15, '2024-04-30', 'medium'],
    ['Swiggy Operations Dashboard', 9, 3, 950000, 'closed_lost', 0, '2024-01-20', 'low'],
    ['Zomato CRM Upgrade', 10, 4, 3200000, 'closed_won', 100, '2024-01-15', 'high'],
    ['Ola Driver Management', 11, 2, 1650000, 'qualification', 35, '2024-03-25', 'medium'],
    ['Razorpay Partner Portal', 12, 3, 2400000, 'negotiation', 75, '2024-02-20', 'high'],
    ['Meesho Seller Platform', 13, 4, 4100000, 'proposal', 55, '2024-03-05', 'high'],
    ['Myntra Fashion AI', 14, 2, 3700000, 'negotiation', 70, '2024-02-10', 'high'],
    ['Nykaa Beauty Tech', 15, 3, 2900000, 'qualification', 40, '2024-04-01', 'high'],
  ];
  for (const [title,cid,oid,value,stage,prob,close,priority] of deals) {
    await run(`INSERT OR IGNORE INTO deals (title,contact_id,owner_id,value,stage,probability,expected_close,priority) VALUES (?,?,?,?,?,?,?,?)`,
      [title,cid,oid,value,stage,prob,close,priority]);
  }

  // Seed Tasks
  const tasks = [
    ['Follow up with Vikram Singh', 'Schedule product demo', 2, 1, 1, '2024-02-05', 'high', 'pending', 'call'],
    ['Send proposal to Arjun', 'Prepare custom proposal deck', 3, 3, 3, '2024-02-03', 'high', 'pending', 'email'],
    ['Contract review — Rohit', 'Legal to review NDA', 4, 7, 7, '2024-02-08', 'high', 'in_progress', 'task'],
    ['Demo for Kavya Iyer', 'Product walkthrough 2pm', 3, 6, 6, '2024-02-06', 'high', 'pending', 'meeting'],
    ['Onboarding call — HDFC', 'Post-sale setup call', 4, 4, 4, '2024-02-10', 'medium', 'completed', 'call'],
    ['LinkedIn outreach — Kiran', 'Send connection request + note', 2, 11, 11, '2024-02-04', 'low', 'pending', 'email'],
    ['Proposal revision — Nisha', 'Update pricing after feedback', 4, 13, 13, '2024-02-07', 'high', 'in_progress', 'task'],
    ['Quarterly review prep', 'Prepare Q1 sales report', 2, null, null, '2024-02-15', 'medium', 'pending', 'task'],
  ];
  for (const [title,desc,oid,cid,did,due,priority,status,type] of tasks) {
    await run(`INSERT OR IGNORE INTO tasks (title,description,owner_id,contact_id,deal_id,due_date,priority,status,type) VALUES (?,?,?,?,?,?,?,?,?)`,
      [title,desc,oid,cid,did,due,priority,status,type]);
  }

  // Seed Activities
  const acts = [
    [2,1,1,'email','Sent intro email','Introduced NexusCRM capabilities to Vikram'],
    [3,2,2,'call','Discovery call','45-min call with Ananya, identified pain points'],
    [4,4,4,'meeting','Contract signed','HDFC Digital Transformation deal closed!'],
    [2,7,7,'call','Negotiation call','Discussed pricing with Rohit from Paytm'],
    [3,6,6,'demo','Product demo','Full product demo with BYJU\'s team — 8 attendees'],
    [4,10,10,'email','Deal closed','Zomato CRM upgrade successfully closed'],
  ];
  for (const [uid,cid,did,type,title,desc] of acts) {
    await run(`INSERT OR IGNORE INTO activities (user_id,contact_id,deal_id,type,title,description) VALUES (?,?,?,?,?,?)`,
      [uid,cid,did,type,title,desc]);
  }

  console.log('\n✅ NexusCRM Database Ready!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👑 Admin  : admin@nexuscrm.io');
  console.log('🔑 Pass   : Admin@NexusCRM2024');
  console.log('👤 Sales  : priya@nexuscrm.io');
  console.log('🔑 Pass   : Sales@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  process.exit(0);
}
init().catch(e => { console.error('❌', e); process.exit(1); });
