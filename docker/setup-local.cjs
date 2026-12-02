const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const target = path.resolve(__dirname, '../.env');
if (fs.existsSync(target)) { console.log('Root .env already exists; preserved.'); process.exit(0); }
const random = () => crypto.randomBytes(24).toString('hex');
fs.writeFileSync(target, `POSTGRES_PASSWORD=${random()}\nJWT_SECRET=${random()}\nADMIN_PASSWORD=${random()}\n`, { flag: 'wx', mode: 0o600 });
console.log('Created root .env with random local database/JWT/admin secrets. Username: admin. Read ADMIN_PASSWORD locally; do not commit .env.');
