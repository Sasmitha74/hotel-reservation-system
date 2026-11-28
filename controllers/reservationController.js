const pool = require('../config/db');
const v = require('../utils/validation');
const {requireRow} = require('../utils/http');
const service = require('../services/reservationService');
const details = `SELECT r.*,c.name AS customer_name,rm.room_number,rm.room_type,rm.branch
 FROM reservations r JOIN customers c ON r.customer_id=c.customer_id
 JOIN rooms rm ON r.room_id=rm.room_id`;
async function list(req,res) {
  const [rows] = await pool.execute(`${details} ORDER BY r.reservation_id`);
  res.json(rows);
}
async function get(req,res) {
  const [rows] = await pool.execute(`${details} WHERE r.reservation_id=?`,[v.id(req.params.id)]);
  res.json(requireRow(rows,'Reservation not found'));
}
async function create(req,res) {
  const result = await service.create(v.reservation(req.body));
  res.status(201).location(`/api/reservations/${result.reservation_id}`).json(result);
}
async function update(req,res) {
  res.json(await service.update(v.id(req.params.id),v.reschedule(req.body)));
}
async function remove(req,res) {
  res.json(await service.cancel(v.id(req.params.id)));
}
module.exports = {list,get,create,update,remove};
