-- Run as root in Workbench AFTER changing the placeholder below.
-- Run once. If account already exists, use ALTER USER separately if necessary.
CREATE USER 'hotel_app'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_A_STRONG_UNIQUE_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON hotel_reservation_db.* TO 'hotel_app'@'127.0.0.1';
SHOW GRANTS FOR 'hotel_app'@'127.0.0.1';
