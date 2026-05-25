# Logging System

A full-stack logging platform built for the mock technical interview task.

## Structure

- `backend`: Express + MongoDB API
- `frontend`: React + Vite dashboard
- `sdk`: Node.js package for sending logs to the backend

## Features

- Developer registration, login, logout
- API key generation per developer
- Create, list, open, and delete applications
- Log ingestion with API key validation
- Logs table with pagination, sorting, and filtering
- Bonus charts:
  - pie chart for INFO/WARN/ERROR ratio
  - line chart for daily log trend

## Local Setup

### 1. Backend

Create `backend/.env` from [backend/.env.example](D:\ITI\Node.js\Node.js Project\logging-system\backend\.env.example).

Required values:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_ORIGINS`
- `NODE_ENV`

Run:

```bash
cd backend
npm install
npm run dev
```

### 2. Frontend

Create `frontend/.env` from [frontend/.env.example](D:\ITI\Node.js\Node.js Project\logging-system\frontend\.env.example).

Run:

```bash
cd frontend
npm install
npm run dev
```

### 3. SDK

```bash
cd sdk
npm test
```

## Deploy Notes

### Backend

- Set `NODE_ENV=production`
- Set `CLIENT_ORIGINS` to your deployed frontend URL, or multiple URLs separated by commas
- Keep `JWT_SECRET` private
- Use your production MongoDB connection string

When `NODE_ENV=production`, auth cookies are sent with:

- `httpOnly: true`
- `secure: true`
- `sameSite: "none"`

That is necessary when frontend and backend are on different domains.

### Frontend

Set:

```bash
VITE_API_BASE_URL=https://your-backend-domain/api
```

## Suggested Hosting

- Backend: Render or Railway
- Frontend: Vercel or Netlify
- Database: MongoDB Atlas

## GitHub Push

From the project root:

```bash
git init
git add .
git commit -m "Initial logging system submission"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## SDK Publish

From `sdk`:

```bash
npm login
npm publish
```

If the package name is already taken, change the `name` field in [sdk/package.json](D:\ITI\Node.js\Node.js Project\logging-system\sdk\package.json) first.
