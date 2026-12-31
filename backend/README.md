# Campus Resource Booking Service — Variant 3 (Clinic Slot & Appointment Booking)

Reconstructed Express + Mongoose + JWT + Socket.IO backend for **Variant 3: Clinic Slot (Resource A) and Appointment (Booking B)**.

## Setup & Run

1. Copy `.env.example` to `.env` and configure `MONGODB_URI` and `JWT_SECRET` (or keep `USE_IN_MEMORY_DB=true` for local zero-config development).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the database (when using an external MongoDB):
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```

## Test Accounts

- Student: `student1` / `pass1234`
- Staff: `staff1` / `pass1234`

## API Endpoints

- `POST /api/v1/auth/login` — Authenticate user and return `accessToken` + `user`
- `GET /api/v1/auth/me` — Get current authenticated user
- `GET /api/v1/resources?page=&limit=&q=` — Public clinic slot catalogue with pagination & search
- `GET /api/v1/resources/:id` — Public single clinic slot detail (404 if not found)
- `POST /api/v1/resources` — Staff-only: create clinic slot
- `PUT /api/v1/resources/:id` — Staff-only: update clinic slot
- `DELETE /api/v1/resources/:id` — Staff-only: delete clinic slot
- `POST /api/v1/bookings` — Student-only: book a clinic slot (201, 409 if already taken, 422 if invalid)
- `GET /api/v1/bookings/mine` — Student-only: list own appointments
- `GET /api/v1/bookings` — Staff-only: list all appointments
- `PATCH /api/v1/bookings/:id/cancel` — Student-only: cancel own appointment
- `PATCH /api/v1/bookings/:id/status` — Staff-only: forward-only status transition (`pending` -> `confirmed`/`cancelled`, `confirmed` -> `completed`/`cancelled`)
- `GET /api/v1/health` — Backend health check
