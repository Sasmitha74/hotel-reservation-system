const { HttpError } = require('./http');
const fail = message => { throw new HttpError(400, message); };
function object(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('JSON object required');
  return body;
}
function id(value, field = 'id') {
  if (!['string', 'number'].includes(typeof value) || !/^[1-9]\d*$/.test(String(value))) fail(`${field} must be a positive integer`);
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result > 2147483647) fail(`${field} is out of range`);
  return result;
}
function text(value, field, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) fail(`${field} is required (maximum ${max} characters)`);
  return value.trim();
}
function date(value, field) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1000-01-01') fail(`${field} must be YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10) !== value) fail(`${field} must be a valid calendar date`);
  return value;
}
function dateRange(body) {
  object(body);
  const check_in = date(body.check_in, 'check_in');
  const check_out = date(body.check_out, 'check_out');
  if (check_out <= check_in) fail('check_out must be after check_in');
  return { check_in, check_out };
}
function room(body) {
  object(body);
  const status = body.status === undefined ? 'AVAILABLE' : body.status;
  if (!['AVAILABLE','MAINTENANCE'].includes(status)) fail('status must be AVAILABLE or MAINTENANCE');
  if (!['number','string'].includes(typeof body.price) || !/^\d{1,8}(\.\d{1,2})?$/.test(String(body.price)) || Number(body.price) <= 0) fail('price must be positive, with up to 8 integer and 2 decimal digits');
  return { room_number: text(body.room_number,'room_number',20), room_type: text(body.room_type,'room_type',50), price: String(body.price), status, branch: text(body.branch,'branch',50) };
}
function customer(body) {
  object(body);
  const email = text(body.email,'email',100).toLowerCase();
  const phone = text(body.phone,'phone',15);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Invalid email address');
  if (!/^\+?\d{7,15}$/.test(phone)) fail('Invalid phone number (7-15 digits, optional + within 15 characters)');
  return { name: text(body.name,'name',100), email, phone };
}
function reservation(body) {
  object(body);
  if (body.status !== undefined && body.status !== 'CONFIRMED') fail('New reservations must be CONFIRMED');
  return { room_id:id(body.room_id,'room_id'), customer_id:id(body.customer_id,'customer_id'), ...dateRange(body) };
}
function reschedule(body) {
  object(body);
  if (body.room_id !== undefined || body.customer_id !== undefined || body.status !== undefined) fail('Only check_in and check_out may be changed; cancel and rebook to change room or customer');
  return dateRange(body);
}
module.exports = { id, date, dateRange, room, customer, reservation, reschedule };
