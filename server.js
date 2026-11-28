const app = require('./app');
const pool = require('./config/db');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
async function start() {
  await pool.query('SELECT 1');
  const server = app.listen(port,host,() => console.log(`Hotel Reservation API running at http://${host}:${port}`));
  server.on('error', async err => { console.error('Server error:',err.code || err.message); await pool.end(); process.exitCode=1; });
  const shutdown = () => server.close(async () => { await pool.end(); });
  process.once('SIGINT',shutdown);
  process.once('SIGTERM',shutdown);
}
start().catch(async err => {
  console.error('Unable to start. Check MySQL and .env:',err.code || err.message);
  await pool.end();
  process.exitCode=1;
});
