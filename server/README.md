# JolCar - Car Rental Booking System

## Project Description

JolCar is an educational car rental booking system.
The application allows users to create, view, update,
delete and filter demo car rental bookings.

This project was developed for Assignment 2
in Backend Web Technologies.

## Team Members

| Member | Responsibilities |
|---|---|
| Ismail | Server setup, booking model and documentation |
| Mustafa | Controllers, routes and data validation |
| Abylkaiyr | Middleware, error handling and API testing |

## Technologies

- Node.js
- Express 5
- JavaScript (ES Modules)
- REST API
- Git and GitHub

## How to Run

Requirements:

- Node.js 24 or newer recommended
- npm

Install dependencies:

```bash
cd server
npm ci
```

Run in development mode:

```bash
npm run dev
```

Run in normal mode:

```bash
npm start
```

The server runs on port 3000 by default.

Base API URL: `http://localhost:3000/api/bookings`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/bookings | Get all bookings |
| GET | /api/bookings?status=pending | Filter bookings by status |
| GET | /api/bookings/:id | Get a booking by ID |
| POST | /api/bookings | Create a booking |
| PUT | /api/bookings/:id | Update a booking |
| DELETE | /api/bookings/:id | Delete a booking |

## Booking Example

```json
{
  "id": 1,
  "car": "Toyota Camry",
  "customer": "Demo Customer A",
  "startDate": "2027-01-10",
  "endDate": "2027-01-13",
  "status": "confirmed"
}
```

Available booking statuses:

- pending
- confirmed
- cancelled

## Middleware

- Logger: logs the HTTP method, URL, status code
  and request duration.
- Validate ID: checks that the booking ID is
  a positive integer.
- Not Found: handles unknown routes.
- Error Handler: handles request and server errors.

## HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful request |
| 201 | Booking created |
| 204 | Booking deleted |
| 400 | Invalid request data |
| 404 | Booking or route not found |
| 500 | Internal server error |

## Project Structure

```text
server/
├── src/
│   ├── controllers/
│   │   └── bookingController.js
│   ├── middleware/
│   │   ├── logger.js
│   │   ├── validateId.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── models/
│   │   └── bookingModel.js
│   ├── routes/
│   │   └── bookingRoutes.js
│   ├── app.js
│   └── server.js
├── package.json
├── package-lock.json
└── README.md
```

## API Request Examples

Get all bookings:

```bash
curl http://localhost:3000/api/bookings
```

Get a booking by ID:

```bash
curl http://localhost:3000/api/bookings/1
```

Create a booking:

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"car":"Kia K5","customer":"Demo Customer C","startDate":"2027-02-01","endDate":"2027-02-03","status":"pending"}'
```

## Data Storage

The project uses an in-memory JavaScript array
instead of a database. All bookings are demo data.
Changes are reset when the server restarts.

## AI Usage

AI was used to assist with backend code generation,
debugging and documentation. Team members implemented,
reviewed and tested their assigned components.