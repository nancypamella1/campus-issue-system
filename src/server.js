require('dotenv').config();
const app = require('./app');
const pool = require('./config/database');
const port = Number(process.env.PORT || 5000);

const server = app.listen(port, () => {
  console.log(`CIRMS API listening on port ${port}`);
});

const shutdown = async signal => {
  console.log(`${signal} received; shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
