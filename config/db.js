const mysql = require('mysql2/promise');

// Keep DATE columns as YYYY-MM-DD rather than timezone-shifted JS Dates.
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'hotel_app',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'hotel_reservation_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});
module.exports = pool;
