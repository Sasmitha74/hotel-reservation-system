# REST API Documentation
Base URL: `http://127.0.0.1:3000/api`

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | /health | Database health check | 200 |
| GET | /rooms | List rooms | 200 |
| GET | /rooms/available?check_in=2026-12-03&check_out=2026-12-05 | Available rooms by dates | 200 |
| GET | /rooms/:id | Get room | 200 |
| POST | /rooms | Create room | 201 |
| PUT | /rooms/:id | Replace room details | 200 |
| DELETE | /rooms/:id | Delete an unreferenced room | 200 |
| GET | /customers | List customers | 200 |
| GET | /customers/:id | Get customer | 200 |
| POST | /customers | Create customer | 201 |
| PUT | /customers/:id | Replace customer details | 200 |
| DELETE | /customers/:id | Delete an unreferenced customer | 200 |
| GET | /reservations | List joined reservation details | 200 |
| GET | /reservations/:id | Get joined reservation details | 200 |
| POST | /reservations | Create reservation | 201 |
| PUT | /reservations/:id | Reschedule confirmed reservation | 200 |
| DELETE | /reservations/:id | Cancel reservation (soft delete) | 200 |

## JSON examples
Use Content-Type: application/json. For PUT room/customer, send all fields. IDs in examples must correspond to your database.

POST /rooms or PUT /rooms/:id
```json
{"room_number":"401","room_type":"Deluxe","price":15000,"status":"AVAILABLE","branch":"Colombo"}
```
POST /customers or PUT /customers/:id
```json
{"name":"Test Customer","email":"test401@example.com","phone":"0770000004"}
```
POST /reservations
```json
{"room_id":1,"customer_id":1,"check_in":"2026-12-05","check_out":"2026-12-08"}
```
PUT /reservations/:id (dates only)
```json
{"check_in":"2026-12-06","check_out":"2026-12-09"}
```
DELETE /reservations/:id returns the record with status CANCELLED. Successful creation returns a new ID and the stored fields. Monetary DECIMAL values may be strings to preserve precision.

## Error statuses
- 400: invalid body, dates, ID, or constraints
- 404: resource/endpoint not found
- 409: overlapping booking, maintenance, duplicate unique field, foreign-key conflict, invalid reservation state
- 413: request too large
- 503: deadlock/lock wait timeout; inspect current state and retry if appropriate
- 500: unexpected server/database error

Example expected conflict response: `{"message":"Room is already booked for the requested dates"}`.
