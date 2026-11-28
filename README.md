# Hotel Room Reservation System – SEN4303

Node.js + Express 5 + MySQL (InnoDB). Backend only, as required by Section D. This is a local educational project, not a production or publicly exposed service. No authentication or frontend is included. Use fictional customer data.

## 1. Database setup (MySQL Workbench)

1. Connect as your MySQL administrator. Open and execute `database/schema.sql`. If Lesson 03 is complete, check the existing tables with `SHOW CREATE TABLE` instead; `IF NOT EXISTS` does not migrate an existing table.
2. Execute `database/sample_data.sql` **once only** on an empty project database. If sample records already exist, skip this step. The script assumes sample IDs are unused. Do not continue to COMMIT if an INSERT fails; run ROLLBACK.
3. Open `database/create_app_user.sql`, replace the password placeholder with a strong unique password, and run as root. Do not save your real password in a submitted file. If the user already exists, reuse it or have the administrator update its password and grants. The app connects via 127.0.0.1.
4. `database/test_queries.sql` contains SELECT/JOIN/availability queries and a rollback demo. Expected-error statements are commented; run individually against the initial sample database only. The rollback demo updates room 1 temporarily.

## 2. Start backend (Windows VS Code)

Open the extracted `hotel-reservation-system` folder in VS Code. Open Terminal > New Terminal, using Command Prompt, then run:

```cmd
npm install
copy .env.example .env
```

Edit `.env`: set DB_PASSWORD to the password you chose for hotel_app. Change DB_PORT if MySQL is not on 3306. Keep the quotes around a password containing `#` or spaces; ensure the value matches your actual password. Keep `.env` private.

```cmd
npm start
```

Expected console output: `Hotel Reservation API running at http://127.0.0.1:3000`. The server checks MySQL before listening. In a browser or Postman, open `http://127.0.0.1:3000/api/health`. Expected JSON: `{"status":"ok","database":"connected"}`.

Use `npm run dev` for automatic restart when editing JS files. Use Ctrl+C to stop. If PowerShell blocks npm.ps1, use Command Prompt or `npm.cmd install` / `npm.cmd start`. In PowerShell the copy command is `Copy-Item .env.example .env`.

## 3. Postman

Import `docs/Hotel_Reservation.postman_collection.json` via Postman > Import. Select the collection. Run requests in the listed order, or use Collection Runner. The collection creates unique test data, stores room/customer/reservation IDs in collection variables, and checks response status. Requests for successful deletion use separate unreferenced records. The cancelled reservation and its related room/customer remain intentionally as history. Repeat runs create new test records. Use only a development database.

See `docs/api-documentation.md` for endpoints and sample JSON. Capture actual successful responses in Postman for the assignment. Do not submit this collection or example output as evidence of testing by itself.

## 4. Tests

`npm test` runs validation unit tests (no DB required). In a second terminal, after `npm start`, run `npm run test:api` to exercise CRUD, input validation, date overlap, availability, cancel/rebook behavior, foreign-key restrictions, and two simultaneous POSTs for the same room/dates. Expected concurrency results: one HTTP 201 and one HTTP 409. This test creates records and leaves cancelled booking history. It does not simulate a database crash. The Postman collection's sequential conflict test is not a substitute for this simultaneous request test.

## 5. Design notes

- `rooms.status` represents operational availability (`AVAILABLE` / `MAINTENANCE`), not whether dates are booked. Existing confirmed bookings are not automatically cancelled when maintenance is set.
- Reservation date intervals are half-open: check-in inclusive, check-out exclusive. Only confirmed reservations block new bookings. Historical dates are accepted for learning/test data; a real booking service would additionally apply business rules on dates.
- Reservation PUT changes dates only. Room and customer are immutable for a reservation: cancel and rebook to change them. DELETE cancels instead of physically deleting, and retains history. `COMPLETED` is supported in the schema; no completion workflow is included.
- Creation, rescheduling and cancellation all lock the parent room row in a single READ COMMITTED InnoDB transaction before checking or changing reservations. COMMIT on success; ROLLBACK on failure. The overlap check uses a locking read and excludes the reservation being edited. A lock timeout/deadlock returns HTTP 503; retry after checking current state.
- This locking protocol prevents conflicting bookings **when all reservation writers use it**. Direct SQL INSERTs or independent apps bypassing the protocol can still create overlapping reservations. Database constraints alone do not enforce non-overlapping date ranges.
- The API uses parameterized SQL, JSON validation and centralized error handling. Do not publish the service without authentication, authorization, TLS, etc.
- Distributed architecture and temporal model discussion belong in theory Sections B/C. This project uses one local relational DB; it does not implement multiple database servers or system-versioned history.

## Troubleshooting

- `ECONNREFUSED`: start MySQL Windows service, check host/port.
- `ER_ACCESS_DENIED_ERROR`: check username, account host, password and grants.
- `ER_BAD_DB_ERROR`: run schema.sql.
- `EADDRINUSE`: another process is using port 3000; change PORT and Postman base_url together.
- Duplicate entry: do not re-run seed data on populated tables.
- HTTP 409 on room/customer deletion: reservations reference the record, including cancelled reservations; use a new unreferenced test record to demonstrate deletion.

This code is a learning scaffold. Understand and adapt it to your own project; run the tests yourself and document actual results. No real API testing screenshots are included.
