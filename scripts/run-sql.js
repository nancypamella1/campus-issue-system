require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const file = process.argv[2];
if (!file) throw new Error('SQL file argument is required');

(async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });
  const sql = fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
  await connection.query(sql);
  await connection.end();
  console.log(`Executed ${file}`);
})().catch(error => {
  console.error(error.message);
  process.exit(1);
});
