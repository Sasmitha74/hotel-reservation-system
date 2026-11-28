const pool = require('../config/db');
const v = require('../utils/validation');
const { HttpError, requireRow } = require('../utils/http');
const transaction = require('../services/transaction');

async function list(req,res) {
  const [rows] = await pool.execute('SELECT * FROM rooms ORDER BY room_id');
  res.json(rows);
}
async function available(req,res) {
  const { check_in,check_out } = v.dateRange(req.query);
  const [rows] = await pool.execute(`SELECT rm.* FROM rooms rm
    WHERE rm.status='AVAILABLE' AND NOT EXISTS (
      SELECT 1 FROM reservations r WHERE r.room_id=rm.room_id
      AND r.status='CONFIRMED' AND r.check_in < ? AND r.check_out > ?
    ) ORDER BY rm.room_id`, [check_out,check_in]);
  res.json(rows);
}
async function get(req,res) {
  const [rows] = await pool.execute('SELECT * FROM rooms WHERE room_id=?',[v.id(req.params.id)]);
  res.json(requireRow(rows,'Room not found'));
}
async function create(req,res) {
  const r = v.room(req.body);
  const [result] = await pool.execute('INSERT INTO rooms (room_number,room_type,price,status,branch) VALUES (?,?,?,?,?)', [r.room_number,r.room_type,r.price,r.status,r.branch]);
  res.status(201).location(`/api/rooms/${result.insertId}`).json({room_id:result.insertId,...r});
}
async function update(req,res) {
  const id = v.id(req.params.id), r = v.room(req.body);
  const updated = await transaction(async conn => {
    const [rows] = await conn.execute('SELECT * FROM rooms WHERE room_id=? FOR UPDATE',[id]);
    requireRow(rows,'Room not found');
    await conn.execute('UPDATE rooms SET room_number=?,room_type=?,price=?,status=?,branch=? WHERE room_id=?',[r.room_number,r.room_type,r.price,r.status,r.branch,id]);
    return {room_id:id,...r};
  });
  res.json(updated);
}
async function remove(req,res) {
  const [result] = await pool.execute('DELETE FROM rooms WHERE room_id=?',[v.id(req.params.id)]);
  if (!result.affectedRows) throw new HttpError(404,'Room not found');
  res.json({message:'Room deleted'});
}
module.exports = {list,available,get,create,update,remove};
