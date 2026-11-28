const transaction = require('./transaction');
const { HttpError, requireRow } = require('../utils/http');

// All reservation mutations acquire the same room row lock first.
// Concurrent bookings for one room therefore cannot pass the overlap check together.
async function lockRoom(conn, roomId) {
  const [rows] = await conn.execute('SELECT room_id,status FROM rooms WHERE room_id=? FOR UPDATE',[roomId]);
  return requireRow(rows,'Room not found');
}
function requireAvailable(room) {
  if (room.status !== 'AVAILABLE') throw new HttpError(409,'Room is under maintenance');
}
async function checkOverlap(conn, roomId, checkIn, checkOut, excludeId = null) {
  const [rows] = await conn.execute(`SELECT reservation_id FROM reservations
    WHERE room_id=? AND status='CONFIRMED'
    AND check_in < ? AND check_out > ?
    AND (? IS NULL OR reservation_id <> ?)
    LIMIT 1 FOR UPDATE`, [roomId,checkOut,checkIn,excludeId,excludeId]);
  if (rows.length) throw new HttpError(409,'Room is already booked for the requested dates');
}
async function create(data) {
  return transaction(async conn => {
    const room = await lockRoom(conn,data.room_id);
    requireAvailable(room);
    const [customers] = await conn.execute('SELECT customer_id FROM customers WHERE customer_id=? FOR SHARE',[data.customer_id]);
    requireRow(customers,'Customer not found');
    await checkOverlap(conn,data.room_id,data.check_in,data.check_out);
    const [result] = await conn.execute(`INSERT INTO reservations
      (room_id,customer_id,check_in,check_out,status) VALUES (?,?,?,?,'CONFIRMED')`,
      [data.room_id,data.customer_id,data.check_in,data.check_out]);
    return {reservation_id:result.insertId,...data,status:'CONFIRMED'};
  });
}
// room_id is immutable after creation; use a cancellation and new booking to change it.
// First look up the room without a lock, then lock room -> reservation in that order.
async function lockExisting(conn,id) {
  const [lookup] = await conn.execute('SELECT room_id FROM reservations WHERE reservation_id=?',[id]);
  const {room_id} = requireRow(lookup,'Reservation not found');
  const room = await lockRoom(conn,room_id);
  const [rows] = await conn.execute('SELECT * FROM reservations WHERE reservation_id=? FOR UPDATE',[id]);
  const reservation = requireRow(rows,'Reservation not found');
  if (reservation.room_id !== room_id) throw new HttpError(409,'Reservation changed; retry');
  return {room,reservation};
}
async function update(id,dates) {
  return transaction(async conn => {
    const {room,reservation} = await lockExisting(conn,id);
    if (reservation.status !== 'CONFIRMED') throw new HttpError(409,'Only confirmed reservations can be rescheduled');
    requireAvailable(room);
    await checkOverlap(conn,room.room_id,dates.check_in,dates.check_out,id);
    await conn.execute('UPDATE reservations SET check_in=?,check_out=? WHERE reservation_id=?',[dates.check_in,dates.check_out,id]);
    return {...reservation,...dates};
  });
}
async function cancel(id) {
  return transaction(async conn => {
    const {reservation} = await lockExisting(conn,id);
    if (reservation.status === 'COMPLETED') throw new HttpError(409,'A completed reservation cannot be cancelled');
    if (reservation.status !== 'CANCELLED') {
      await conn.execute("UPDATE reservations SET status='CANCELLED' WHERE reservation_id=?",[id]);
    }
    return {...reservation,status:'CANCELLED'};
  });
}
module.exports = {create,update,cancel};
