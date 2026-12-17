require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../src/config/database');

const [fullName, email, password] = process.argv.slice(2);
if (!fullName || !email || !password) {
  console.error('Usage: npm run db:create-admin -- "Full Name" "email@example.com" "StrongPassword"');
  process.exit(1);
}
if (password.length < 12) {
  console.error('Password must be at least 12 characters.');
  process.exit(1);
}

(async () => {
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.query(
    'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
    [fullName, email.toLowerCase(), hash, 'admin']
  );
  console.log(`Administrator created with ID ${result.insertId}`);
  await pool.end();
})().catch(error => {
  console.error(error.code === 'ER_DUP_ENTRY' ? 'That email is already registered.' : error.message);
  process.exit(1);
});
