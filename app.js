require('dotenv').config();
const express = require('express');
const pool = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'100kb'}));
app.get('/', (req,res) => res.json({message:'Hotel Room Reservation System API',health:'/api/health'}));
app.get('/api/health', async (req,res) => {
  await pool.query('SELECT 1');
  res.json({status:'ok',database:'connected'});
});
app.use('/api/rooms',require('./routes/roomRoutes'));
app.use('/api/customers',require('./routes/customerRoutes'));
app.use('/api/reservations',require('./routes/reservationRoutes'));
app.use((req,res) => res.status(404).json({message:'Endpoint not found'}));
app.use(errorHandler);
module.exports = app;
