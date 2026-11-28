-- Run as an administrator. MySQL 8.0.16+ (8.4 LTS recommended).
CREATE DATABASE IF NOT EXISTS hotel_reservation_db
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hotel_reservation_db;

CREATE TABLE IF NOT EXISTS rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL,
    room_type VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    branch VARCHAR(50) NOT NULL,
    CONSTRAINT uq_branch_room UNIQUE (branch, room_number),
    CONSTRAINT chk_room_price CHECK (price > 0),
    CONSTRAINT chk_room_status CHECK (status IN ('AVAILABLE', 'MAINTENANCE'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservations (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    room_id INT NOT NULL,
    customer_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
    CONSTRAINT fk_reservation_room FOREIGN KEY (room_id)
        REFERENCES rooms(room_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_reservation_customer FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_reservation_dates CHECK (check_out > check_in),
    CONSTRAINT chk_reservation_status CHECK (status IN ('CONFIRMED','CANCELLED','COMPLETED')),
    INDEX idx_room_booking (room_id, status, check_in, check_out)
) ENGINE=InnoDB;
