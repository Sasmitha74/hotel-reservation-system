const pool = require('../config/db');
const v = require('../utils/validation');
const { HttpError, requireRow } = require('../utils/http');
const transaction = require('../services/transaction');
async function list(req,res) {
  const [rows] = await pool.execute('SELECT * FROM customers ORDER BY customer_id');
  res.json(rows);
}
async function get(req,res) {
  const [rows] = await pool.execute('SELECT * FROM customers WHERE customer_id=?',[v.id(req.params.id)]);
  res.json(requireRow(rows,'Customer not found'));
}
async function create(req,res) {
  const c = v.customer(req.body);
  const [result] = await pool.execute('INSERT INTO customers (name,email,phone) VALUES (?,?,?)',[c.name,c.email,c.phone]);
  res.status(201).location(`/api/customers/${result.insertId}`).json({customer_id:result.insertId,...c});
}
async function update(req,res) {
  const id = v.id(req.params.id), c = v.customer(req.body);
  const updated = await transaction(async conn => {
    const [rows] = await conn.execute('SELECT customer_id FROM customers WHERE customer_id=? FOR UPDATE',[id]);
    requireRow(rows,'Customer not found');
    await conn.execute('UPDATE customers SET name=?,email=?,phone=? WHERE customer_id=?',[c.name,c.email,c.phone,id]);
    return {customer_id:id,...c};
  });
  res.json(updated);
}
async function remove(req,res) {
  const [result] = await pool.execute('DELETE FROM customers WHERE customer_id=?',[v.id(req.params.id)]);
  if (!result.affectedRows) throw new HttpError(404,'Customer not found');
  res.json({message:'Customer deleted'});
}
module.exports = {list,get,create,update,remove};
