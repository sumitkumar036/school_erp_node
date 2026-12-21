# School ERP

## Run the backend
1. Load `backend/schema.sql` into an empty MySQL 8 database; start MongoDB.
2. In `backend`: copy `.env.example` to `.env`, fill it, `npm install`, `npm run seed`, `npm start`.
3. Log in as school code `PLATFORM`, user `superadmin`, then `POST /api/schools/onboard`.

## Run the frontend
In `frontend`: copy `.env.example` to `.env`, `npm install`, `npm run dev`.

## Add data
As school admin: `POST /api/admin/sections`, `/api/admin/teachers`, `/api/admin/students`.
