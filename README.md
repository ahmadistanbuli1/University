# Shamal Private University Portal

A role-based web portal for Shamal Private University. It brings public information, academic records, student services, tuition, a digital library, and news into one system, with a separate workspace for each role.

The interface is bilingual (Arabic and English) and switches reading direction with the language. Accounts are created by staff. There is no public self-registration.

## What it covers

| Area | What a reader should expect |
|------|-----------------------------|
| Public site | Home, news, digital library, and a FAQ assistant before sign-in |
| Students | Courses, grades, study plan, appeals, transcripts, clearance, tuition, discounts |
| Faculty | Class lists and practical then theory grade entry |
| Student Affairs | Student records, requests, tuition status, password resets, annual promotion |
| Exam office | Grade batches, official transcripts, and the student grade book |
| Administration | Users, curriculum, finance settings, appeals, discounts, audit log |
| College managers | College-scoped students, curriculum, news, and requests to administration |
| Library | Catalog management and public or signed-in reading |

## Screenshots

Place each capture in `docs/screenshots/` using the file name under the heading. The image appears directly below its title.

### Home

![Home](docs/screenshots/01-home.png)

### Sign in

![Sign in](docs/screenshots/02-login.png)

### News

![News](docs/screenshots/03-news.png)

### Digital library

![Digital library](docs/screenshots/04-library.png)

### Student workspace

![Student workspace](docs/screenshots/05-student.png)

### Grades and study plan

![Grades and study plan](docs/screenshots/06-grades.png)

### Faculty grade entry

![Faculty grade entry](docs/screenshots/07-faculty-grades.png)

### Student Affairs

![Student Affairs](docs/screenshots/08-affairs.png)

### Exam office

![Exam office](docs/screenshots/09-exam-officer.png)

### Administration

![Administration](docs/screenshots/10-admin.png)

## Architecture

The repository is an npm workspace with two applications.

The client is a React single-page app. It talks to the API through Vite’s development proxy, keeps server state in TanStack Query, and keeps the session in Redux. Routes are guarded by role.

The server is an Express application organized by domain. Each domain follows a small MVCS path: route, controller, service, repository, then Prisma. Zod validates input. Authentication is a JWT stored in an HTTP-only cookie, and role checks sit in front of protected routes. The layout is close to a NestJS module without using the NestJS runtime.

PostgreSQL is the system of record. Prisma owns the schema and migrations. Uploaded files (books, identity photos, news images) live on disk under the server upload directory.

Optional text help (news summaries, appeal wording, the FAQ assistant, and an academic-standing explanation) goes through the server to the Gemini API. The API key never ships to the browser. If the key is absent, those features report that they are not configured and the rest of the portal keeps working.

```
Browser
  |
  |  HTTPS, cookie session
  v
React (Vite)  ---- /api ---->  Express
                                 |
                                 |  domain services
                                 v
                              Prisma  -->  PostgreSQL
                                 |
                                 +-->  uploads on disk
                                 +-->  Gemini (optional)
```

## Stack

| Layer | Choice |
|-------|--------|
| Interface | React 18, TypeScript, Vite, Tailwind CSS 4, React Router |
| Client state | TanStack Query, Redux Toolkit |
| Language | i18next, with Arabic as the default and full right-to-left layout |
| API | Express 4, Zod, Helmet, rate limiting |
| Data | PostgreSQL 16, Prisma |
| Auth | bcrypt password hashes, JWT in an HTTP-only cookie |
| Documents | PDFKit for transcripts and clearance certificates |
| Tests | Vitest on the server |
| Local database | Docker Compose |

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- Docker, if you want the bundled PostgreSQL instead of a local install

## Run it locally

From the repository root:

```bash
npm install
docker compose up -d
```

Copy the server environment file and leave the sample database URL if you are using Docker:

```bash
# Windows PowerShell
Copy-Item server/.env.example server/.env

# macOS or Linux
cp server/.env.example server/.env
```

Apply the schema and load the demo university:

```bash
cd server
npx prisma generate
npx prisma migrate deploy
npx tsx prisma/fix-staff.ts
npx prisma db seed
cd ..
```

Start the API and the interface in two terminals.

```bash
npm run dev:server
```

```bash
npm run dev:client
```

Open [http://localhost:5173](http://localhost:5173). The API listens on [http://localhost:4000](http://localhost:4000).

The client does not need `VITE_API_URL` in local development. Vite forwards `/api` and `/uploads` to the API.

To use your own PostgreSQL instead of Docker, create a database named `university` and set `DATABASE_URL` in `server/.env` before the Prisma commands.

## Demo accounts

Every seeded account uses the password `Password123!`.

| Role | Email |
|------|-------|
| Administrator | admin@university.edu |
| Student Affairs | affairs@university.edu |
| Faculty | faculty@university.edu |
| Exam officer | exams@university.edu |
| Librarian | librarian@university.edu |
| College manager | manager.infoeng@university.edu |

Other college managers follow the same pattern (`manager.medeng@university.edu`, `manager.pharmacy@university.edu`, and so on). Student emails are listed in `docs/accounts/md/student-accounts.md` after the seed runs.

These accounts are for demonstration. Change `JWT_SECRET` and do not reuse the demo password outside a local database.

## Repository layout

```
client/          React application
server/          Express API, Prisma schema, seed
server/prisma/   schema, migrations, seed scripts
docs/            project notes and screenshot folder
docker-compose.yml
```

## Scripts

From the repository root:

| Command | Effect |
|---------|--------|
| `npm run dev:client` | Vite on port 5173 |
| `npm run dev:server` | API with reload on port 4000 |
| `npm test` | Workspace tests |
| `npm run build` | Production build of client and server |
| `npm run db:seed` | Re-run the Prisma seed |

## Configuration

Server settings live in `server/.env`. The sample file is `server/.env.example`.

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Signing secret, at least 32 characters outside local use |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `PORT` | API port, default `4000` |
| `CLIENT_ORIGIN` | Allowed browser origin for cookies |
| `UPLOAD_DIR` | Where uploaded files are stored |
| `GEMINI_API_KEY` | Optional. Enables the text assistant |
| `GEMINI_MODEL` | Optional model name |

## Scope of this build

Payment inside the portal is simulated so the tuition flow can be demonstrated without a bank gateway. Grade rules, request approvals, and role checks are enforced on the server, not only in the interface.

This repository is a graduation project for Shamal Private University.
