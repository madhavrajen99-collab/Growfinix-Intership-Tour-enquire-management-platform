# Tour Enquiry Management Platform

A full-stack internship project for Task 2. Tour staff can sign in, add and manage enquiries, and review enquiry status from a responsive dashboard. Each account only sees its own enquiries.

## Features

- Register, sign in, restore a session, and sign out
- Passwords hashed with bcryptjs; JWT session stored in an HttpOnly cookie
- Create, read, update, search, filter, and delete tour enquiries
- Desktop data table that changes to enquiry cards on narrow screens
- Dashboard totals for new, quoted, and booked enquiries
- PostgreSQL storage with parameterized SQL queries and user-scoped access
- Responsive React interface styled with Tailwind CSS
- Helmet headers, CORS allow-list, and rate limiting for authentication routes

## Tools used

- React 19 and Vite
- Tailwind CSS 4
- Node.js and Express 5
- PostgreSQL with node-postgres (`pg`)
- JSON Web Token (`jsonwebtoken`) and `bcryptjs`

## Requirements

- Node.js 22.12 or newer
- npm
- PostgreSQL 15 or newer, local or hosted

## Run locally

1. Open a terminal in this project folder and install the root tool:

   ```bash
   npm install
   ```

2. Install the frontend and backend packages:

   ```bash
   npm run setup
   ```

3. Create an empty PostgreSQL database named `tour_enquiries` (for example, run `CREATE DATABASE tour_enquiries;` in `psql`), or use an existing hosted database.

4. Copy `server/.env.example` to `server/.env` (in PowerShell: `Copy-Item server/.env.example server/.env`). Set `DATABASE_URL` to your PostgreSQL connection string and replace `JWT_SECRET` with a long random value. The server creates its tables the first time it starts.

   Generate a secret with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

5. Start the frontend and backend:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:5173](http://localhost:5173), create an account, and add a tour enquiry.

The Vite development server forwards `/api` requests to Express at `http://localhost:4000`.

## Production build

Build the frontend and run the API in production mode:

```bash
npm run build
npm start
```

When `NODE_ENV=production`, Express serves the built frontend from `client/dist`. Configure `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_ORIGINS` in the hosting provider. For a same-origin deployment, keep `COOKIE_SAME_SITE=lax`; the cookie is marked `Secure` in production. Set `DATABASE_SSL=true` if your PostgreSQL provider requires TLS and presents a certificate trusted by Node.js. A same-origin frontend/API deployment is recommended for cookie sessions.

## Environment variables

See `server/.env.example`. Do not commit `server/.env` or expose the JWT secret in frontend code.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account and start a session |
| `POST` | `/api/auth/login` | Sign in and start a session |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/me` | Return the signed-in user |
| `GET` | `/api/enquiries` | List your enquiries; supports `search` and `status` filters |
| `POST` | `/api/enquiries` | Create an enquiry |
| `PUT` | `/api/enquiries/:id` | Update an enquiry you own |
| `DELETE` | `/api/enquiries/:id` | Delete an enquiry you own |
| `GET` | `/api/health` | Check whether the API is running |

The authentication rate limiter uses in-memory storage, which is suitable for a single-instance learning project. For a multi-instance production deployment, move rate-limit state to a shared store such as Redis.
