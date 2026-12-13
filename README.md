
# Event Ticket Booking System

A full-stack event ticket booking application built using React, Node.js, Express.js, and MongoDB.

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Role-based access control

### Event Management
- Browse upcoming events
- Search by event name, venue, category, date, and price
- Admin can create, update, and delete events
- Admin can add available seats

### Ticket Booking
- Book multiple tickets
- Automatic seat availability updates
- Calculate total booking price
- View personal booking history
- Cancel bookings before the event starts
- Restore seats after cancellation
- Prevent duplicate cancellation and unauthorized access

## Technology Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

**Testing**
- Jest
- Supertest
- MongoDB Memory Server

## Project Structure

```text
event-ticket-booking-system/
├── backend/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
├── prompts/
├── screenshots/
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Community Server
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd event-ticket-booking-system
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Configure your MongoDB URI and JWT secret in `.env`.

Start MongoDB, then seed the database:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Events

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | User |
| GET | `/api/events/search` | User |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| PATCH | `/api/events/:id/seats` | Admin |
| POST | `/api/events/:id/book` | User |

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/bookings/me` | User |
| DELETE | `/api/bookings/:id/cancel` | Booking owner |

## Testing

Run backend tests:

```bash
cd backend
npm test
```

Build the frontend:

```bash
cd frontend
npm run build
```

## Screenshots

Application screenshots are available in the `screenshots/` directory.

## My AI Usage

AI assistance was used during development for:
- Understanding project requirements and planning the architecture.
- Generating and explaining backend and frontend implementation steps.
- Debugging errors and improving code.
- Designing and reviewing API endpoints.
- Preparing test cases and documentation.

All generated code was reviewed, tested, and integrated into the project.

## Author

Mohammad Mazhum
