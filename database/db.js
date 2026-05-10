const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const DB_PATH = path.join(__dirname, 'nexuscrm.db');
let db;
function getDb() {
  if (!db) {
    db = new sqlite3.Database(DB_PATH, err => { if (err) console.error(err); else console.log('✅ DB Connected'); });
    db.run('PRAGMA foreign_keys = ON');
  }
  return db;
}
function run(sql, params = []) {
  return new Promise((res, rej) => getDb().run(sql, params, function(err) { err ? rej(err) : res({ lastID: this.lastID, changes: this.changes }); }));
}
function get(sql, params = []) {
  return new Promise((res, rej) => getDb().get(sql, params, (err, row) => err ? rej(err) : res(row)));
}
function all(sql, params = []) {
  return new Promise((res, rej) => getDb().all(sql, params, (err, rows) => err ? rej(err) : res(rows)));
}
module.exports = { run, get, all };
