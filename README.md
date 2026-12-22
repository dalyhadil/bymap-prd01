# ByMap - Moderation Console

A web-based moderation console for reviewing community reports and managing moderation decisions.

## Technologies
- Backend: Node.js, Express.js, MongoDB, Mongoose
- Frontend: Angular
- Authentication: JWT
- Testing: Vitest, Supertest

## Features
- Secure login with Admin and Moderator roles.
- Filter reports by status, reason and city.
- Paginated reports ordered from oldest to newest.
- View report details, post content and author information.
- Dismiss reports, remove posts or warn authors.
- Suspend authors (Admin only).
- Immutable audit history through the API.
- Dashboard statistics by city and day.

## Installation
```bash
npm install
cd client
npm install
cd ..
```

Configure `.env` using `.env.example` and ensure MongoDB is running.

## Seed Demo Data
```bash
npm run seed
```
- 3 cities, 10 zones, 50 users.
- 200 posts and 60 reports covering 30 days.
- Reasons: spam, scam, hateful_content, other.

## Demo Accounts
- Admin: admin@bymap.test
- Moderator: moderator@bymap.test
- Password: Demo1234!

## Run the Application
Backend (terminal 1):
```bash
npm run dev
```
Frontend (terminal 2):
```bash
cd client
npm start
```
Open http://localhost:4200

## Tests
```bash
npm test
```
The API test suite contains 6 automated tests, including authentication and role permissions.

## Main API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Login |
| GET | /api/reports | List and filter reports |
| GET | /api/reports/:id | Report details |
| PATCH | /api/moderation/:id/decision | Apply moderation decision |
| GET | /api/audit-logs | Audit history (Admin only) |
| GET | /api/stats | Dashboard statistics |

Reports support status, reason, city and pagination filters.
Moderation decisions require a written reason. Decisions on a post close its other pending reports.

## Data Models
User, City, Zone, Post, Report and AuditLog.

## Security
- JWT authentication and role-based authorization.
- Only Admins can suspend accounts and access audit logs.
- Every moderation action records its actor, reason, timestamp and before/after state.
- No API endpoint allows modifying or deleting audit records.

## Limitations
Notification campaigns are not implemented.

## Usage of AI
AI tools were used for implementation guidance, debugging assistance and documentation. The code was reviewed and tested during development.
