USE hotel_reservation_db;
SHOW TABLES;
DESCRIBE rooms;
DESCRIBE customers;
DESCRIBE reservations;
SELECT TABLE_NAME, ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'hotel_reservation_db';
SELECT * FROM rooms;
SELECT * FROM customers;
SELECT * FROM reservations;
SELECT * FROM rooms WHERE branch = 'Colombo';
SELECT * FROM rooms WHERE price <= 10000;
SELECT * FROM rooms ORDER BY price ASC;
SELECT * FROM reservations WHERE status = 'CONFIRMED';
SELECT COUNT(*) AS total_reservations FROM reservations;
SELECT r.reservation_id,c.name AS customer_name,rm.room_number,rm.room_type,rm.branch,r.check_in,r.check_out,r.status
FROM reservations r JOIN customers c ON r.customer_id=c.customer_id JOIN rooms rm ON r.room_id=rm.room_id;
SELECT r.reservation_id,c.name AS customer_name,rm.room_number,rm.price AS price_per_night,
DATEDIFF(r.check_out,r.check_in) AS total_nights,DATEDIFF(r.check_out,r.check_in)*rm.price AS total_price
FROM reservations r JOIN customers c ON r.customer_id=c.customer_id JOIN rooms rm ON r.room_id=rm.room_id
WHERE r.status='CONFIRMED';
SELECT rm.* FROM rooms rm WHERE rm.status='AVAILABLE' AND NOT EXISTS (
 SELECT 1 FROM reservations r WHERE r.room_id=rm.room_id AND r.status='CONFIRMED'
 AND r.check_in < '2026-12-05' AND r.check_out > '2026-12-03'
);
-- Run this transaction as one block in the same connection.
START TRANSACTION;
UPDATE rooms SET price=20000 WHERE room_id=1;
SELECT * FROM rooms WHERE room_id=1;
ROLLBACK;
SELECT * FROM rooms WHERE room_id=1;
SELECT 'rooms' AS table_name,COUNT(*) AS total_records FROM rooms
UNION ALL SELECT 'customers',COUNT(*) FROM customers
UNION ALL SELECT 'reservations',COUNT(*) FROM reservations;
-- Expected errors: run one at a time on the initial sample database.
-- INSERT INTO rooms (room_number,room_type,price,branch) VALUES ('999','Single',-5000,'Colombo');
-- INSERT INTO customers (name,email,phone) VALUES ('Test','kamal@example.com','0700000000');
-- INSERT INTO reservations (room_id,customer_id,check_in,check_out) VALUES (1,1,'2026-12-20','2026-12-15');
-- INSERT INTO reservations (room_id,customer_id,check_in,check_out) VALUES (999,1,'2026-12-20','2026-12-25');
-- DELETE FROM rooms WHERE room_id=1;
