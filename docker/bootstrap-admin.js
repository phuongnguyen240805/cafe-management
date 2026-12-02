const { Client } = require('pg');
const bcrypt = require('bcryptjs');
(async () => {
  if (!process.env.ADMIN_PASSWORD) throw Error('ADMIN_PASSWORD required');
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await db.query("INSERT INTO users(name,username,password,role) VALUES($1,$2,$3,'admin') ON CONFLICT(username) DO NOTHING", ['Local Admin', process.env.ADMIN_USERNAME || 'admin', await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)]);
  await db.end();
  console.log('Local admin initialized (existing credentials preserved).');
})().catch(e => { console.error(e.message); process.exit(1); });
