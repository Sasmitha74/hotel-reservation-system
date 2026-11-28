-- Run ONCE, only if all three tables are empty and IDs 1-4 are unused.
USE hotel_reservation_db;
START TRANSACTION;
INSERT INTO rooms (room_id, room_number, room_type, price, status, branch) VALUES
(1,'101','Deluxe',15000.00,'AVAILABLE','Colombo'),
(2,'102','Double',10000.00,'AVAILABLE','Colombo'),
(3,'201','Single',7500.00,'AVAILABLE','Kandy'),
(4,'301','Deluxe',18000.00,'MAINTENANCE','Galle');
INSERT INTO customers (customer_id, name, email, phone) VALUES
(1,'Kamal Perera','kamal@example.com','0770000001'),
(2,'Nimal Silva','nimal@example.com','0710000002'),
(3,'Amaya Fernando','amaya@example.com','0760000003');
INSERT INTO reservations (reservation_id,room_id,customer_id,check_in,check_out,status) VALUES
(1,1,1,'2026-12-01','2026-12-05','CONFIRMED'),
(2,2,2,'2026-12-03','2026-12-06','CANCELLED'),
(3,3,3,'2026-12-10','2026-12-15','CONFIRMED');
COMMIT;
