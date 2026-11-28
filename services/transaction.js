const pool = require('../config/db');
// One physical connection for begin, all statements, commit/rollback and release.
async function transaction(work) {
  const conn = await pool.getConnection();
  let active = false;
  let reusable = true;
  try {
    await conn.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    await conn.beginTransaction();
    active = true;
    const result = await work(conn);
    await conn.commit();
    active = false;
    return result;
  } catch (err) {
    if (active) {
      try { await conn.rollback(); }
      catch (rollbackError) { reusable = false; conn.destroy(); console.error('Rollback failed:', rollbackError.code || rollbackError.name); }
    } else {
      // A failed begin can leave session state uncertain.
      reusable = false;
      conn.destroy();
    }
    throw err;
  } finally {
    if (reusable) conn.release();
  }
}
module.exports = transaction;
