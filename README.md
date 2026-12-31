# Campus Resource Booking Service — Variant 3 (Clinic Slot & Appointment)

Full-stack coursework project for **CSC337 Advanced Web Technologies**:
- `backend/`: Reconstructed midterm Express.js + Mongoose + JWT + Socket.IO API
- `frontend/`: Final-term Next.js App Router (TypeScript + Tailwind CSS + TanStack Query + NextAuth + Pino + Jest + Playwright)

## Quick Start (Local Development)

### 1. Start the Backend
```bash
cd backend
npm install
npm start
```
The backend runs on `http://localhost:5000` (using `USE_IN_MEMORY_DB=true` by default so it works without a local `mongod`, and seeds `student1` / `pass1234` and `staff1` / `pass1234` automatically).

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:3000`.

### 3. Run Tests
```bash
cd frontend
npm test
```

## Evidence & Submission Checklist

- `frontend/DECISIONS.md` — Rendering strategies (SSG, ISR, SSR, Client Component)
- `evidence/tests.png` — Screenshot of `npm test` passing
- `evidence/logs.txt` — Structured Pino logs showing `x-correlation-id` across at least 2 log lines for a single request
