# ByMap - Moderation Console

Mini console de moderation des signalements.

## Technologies
- Backend: Node.js, Express, MongoDB, Mongoose
- Frontend: Angular
- Authentication: JWT
- Tests: Vitest and Supertest

## Installation
1. Install dependencies:
```powershell
npm.cmd install
cd client
npm.cmd install
cd ..
```

2. Configure `.env` using `.env.example`.
3. Start MongoDB.

## Demo data
Run: `npm.cmd run seed`
- 3 cities, 10 zones, 50 users
- 200 posts and 60 reports over 30 days
- Reasons: spam, scam, hateful_content, other

## Demo accounts
- Admin: admin@bymap.test
- Moderator: moderator@bymap.test
- Password: Demo1234!

## Run
Backend: `npm.cmd run dev`
Frontend: `cd client` then `npm.cmd start`

## Tests
Run: `npm.cmd test`

## Main API routes
- POST /api/auth/login
- GET /api/reports
- GET /api/reports/:id
- PATCH /api/moderation/:id/decision
- GET /api/audit-logs (admin only)
- GET /api/stats

## Security
- JWT authentication and role-based access.
- Only admins can suspend accounts and read audit logs.
- Moderation decisions require a written reason.
- Audit logs have no update or delete API route.

## Data models
User, City, Zone, Post, Report and AuditLog.

## Limitations
Notification campaigns are not implemented.

## Usage of AI
AI was used for implementation guidance, debugging assistance and documentation. The code was reviewed and tested during development.
