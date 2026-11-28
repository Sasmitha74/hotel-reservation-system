const { HttpError } = require('../utils/http');
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message:'Invalid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message:'Request body too large' });
  const known = {
    ER_DUP_ENTRY: [409, 'A record with the same unique value already exists'],
    ER_ROW_IS_REFERENCED_2: [409, 'Cannot delete: related reservations exist'],
    ER_NO_REFERENCED_ROW_2: [409, 'Related room or customer does not exist'],
    ER_CHECK_CONSTRAINT_VIOLATED: [400, 'Database constraint violated'],
    ER_DATA_TOO_LONG: [400, 'Input exceeds allowed length'],
    ER_LOCK_DEADLOCK: [503, 'Concurrent transaction conflict; retry the request'],
    ER_LOCK_WAIT_TIMEOUT: [503, 'Database busy; retry the request']
  };
  if (known[err.code]) {
    const [status,message] = known[err.code];
    return res.status(status).json({ message });
  }
  console.error('Unexpected error:', err.code || err.name);
  return res.status(500).json({ message:'Internal server error' });
}
module.exports = errorHandler;
