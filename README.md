# JolCar

JolCar is a web-based carsharing and vehicle rental booking platform for Astana with an Express 5 REST API and an interactive browser client.

## Team

| Member | Responsibilities |
|---|---|
| Ismail Shargazin (`IsmailShargazin`) | Server setup, booking model and documentation |
| Mustafa Rayazov (`mrreikol`) | Controllers, routes and data validation |
| Abylkaiyr Sultanov (`flwrhx11-collab`) | Middleware, error handling and API testing |

## Requirements

- Node.js 24 or newer
- npm

## Installation and Running

From the repository root:

```bash
cd server
npm ci
npm run dev
```

- `npm run dev` starts the server with `node --watch` (auto-restarts on file changes).
- `npm start` starts the server in standard mode without watching.
- Default port: `3000` (configurable via the `PORT` environment variable).
- Web client: `http://localhost:3000`
- Base API URL: `http://localhost:3000/api/bookings`

## API Endpoints

| Method | Path | Request Body | Success Code | Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings` | None (optional query: `?status=pending\|confirmed\|cancelled`) | `200 OK` | `400`, `500` |
| `GET` | `/api/bookings/:id` | None | `200 OK` | `400`, `404`, `500` |
| `POST` | `/api/bookings` | `{ "car", "customer", "startDate", "endDate", "status" }` | `201 Created` | `400`, `500` |
| `PUT` | `/api/bookings/:id` | `{ "car", "customer", "startDate", "endDate", "status" }` | `200 OK` | `400`, `404`, `500` |
| `DELETE` | `/api/bookings/:id` | None | `204 No Content` | `400`, `404`, `500` |

### Field Rules

- `car`, `customer`: non-empty strings.
- `startDate`, `endDate`: valid `YYYY-MM-DD` dates with `endDate` after `startDate`.
- `status`: one of `pending`, `confirmed`, or `cancelled`.
- All error responses return JSON in the format `{ "message": "..." }`.

## Folder Structure

- `client/` — Static frontend (HTML, CSS, modular Vanilla JavaScript using `fetch()`, and vehicle assets).
- `server/src/` — Express 5 application entry point (`server.js`) and app wiring (`app.js`).
- `server/src/routes/` — Express router mapping `/api/bookings` endpoints to controller handlers.
- `server/src/controllers/` — Input validation and HTTP response logic for booking operations.
- `server/src/models/` — In-memory bookings array and CRUD data access functions.
- `server/src/middleware/` — Custom request logger, positive-integer ID validator, JSON 404 handler, and centralized error handler.

## Example Request and Response

Request:

```bash
curl -i -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"car":"Kia K5","customer":"Aidar Nurlanov","startDate":"2027-02-10","endDate":"2027-02-14","status":"confirmed"}'
```

Response (`201 Created`):

```json
{
  "id": 3,
  "car": "Kia K5",
  "customer": "Aidar Nurlanov",
  "startDate": "2027-02-10",
  "endDate": "2027-02-14",
  "status": "confirmed"
}
```

## Notes

Bookings are stored in memory and reset to initial demo records when the server restarts.
