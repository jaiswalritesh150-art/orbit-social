# Orbit Social
Mini social feed for the 3W Full Stack internship, inspired by TaskPlanet's Social page.

## Features
Email/password auth (bcrypt + JWT), text and/or image posts (Cloudinary), public feed with cursor pagination, optimistic likes with names, embedded comments, owner-only delete, responsive UI.

## Stack and structure
React + Vite, React Router, Axios, plain CSS, Lucide | Express, Mongoose, Multer, Cloudinary | MongoDB Atlas
- `backend/`: config, controllers, middleware, models, routes, utils, server.js
- `frontend/src/`: components, pages, context, services, styles

## Setup (Windows PowerShell)
Needs Node.js 20 or newer.
```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env
notepad .env
npm.cmd run dev
```
In a second PowerShell window, from the project root:
```powershell
cd frontend
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```
Open http://localhost:5173

## Services
- **Atlas:** create a free cluster and database user, allow your IP under Network Access, copy the Node.js connection string into `MONGODB_URI` with `/social` before the `?`.
- **Cloudinary:** copy cloud name, API key and API secret into `backend/.env`.
- **JWT secret:** `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Likes created before usernames were stored must be converted once: run `npm.cmd run migrate:likes` in `backend`.

Health check: `GET /api/health` (200 when the database is connected, otherwise 503). On Render, set it as the Health Check Path.

## API
| Method | Path | Auth | Body / query |
|---|---|---|---|
| POST | /api/auth/register | No | name, email, password |
| POST | /api/auth/login | No | email, password |
| GET | /api/auth/me | Yes | |
| GET | /api/posts | No | before, limit |
| GET | /api/posts/:id | No | |
| POST | /api/posts | Yes | multipart: text, image |
| DELETE | /api/posts/:id | Owner | |
| POST | /api/posts/:id/like | Yes | liked: true/false |
| POST | /api/posts/:id/comments | Yes | text |

## Database (two collections)
- **users:** name, email (unique), password (hash), createdAt
- **posts:** user, text, imageUrl, likes[{user, username}], comments[{user, username, text, createdAt}], createdAt, updatedAt

## Deployment
1. Push to GitHub (`.env` is ignored).
2. **Render** Web Service: root `backend`, build `npm ci`, start `npm start`; add the variables from `.env.example` (not PORT). Allow Render's outbound IPs in Atlas.
3. **Vercel:** root `frontend`, preset Vite, set `VITE_API_URL=https://YOUR-API.onrender.com/api`.
4. Set Render's `CLIENT_URL` to the exact Vercel URL, with no trailing slash, and redeploy.

## Manual test checklist
- [ ] Register, log in, refresh, log out; duplicate email is rejected
- [ ] Text-only, image-only and combined posts; empty and oversized uploads rejected
- [ ] Like/unlike, repeat like does not double count; comment; empty comment rejected
- [ ] Requests without a token get 401; deleting another user's post gets 403
- [ ] 11+ posts show "Load more"; check phone width and browser console

## Screenshots
_Add: login, feed, mobile._
