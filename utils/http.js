class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function requireRow(rows, message) {
  if (!rows.length) throw new HttpError(404, message);
  return rows[0];
}
module.exports = { HttpError, requireRow };
