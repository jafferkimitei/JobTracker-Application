# Orbit JobTracker

Orbit is a full-stack job-search command center built with **Spring Boot 4**, **Java 21**, **PostgreSQL**, **React 19**, and **TypeScript**. It turns a basic application list into a responsive dashboard with live analytics, a drag-and-drop hiring pipeline, powerful filtering, and complete application management.

## Product preview

### Overview dashboard

![Orbit overview dashboard](frontend/public/Orbit-overview.png)

### Hiring pipeline

![Orbit drag-and-drop hiring pipeline](frontend/public/Orbit-pipeline.png)

### Applications library

![Orbit applications library](frontend/public/Orbit-application.png)

## Highlights

- Premium responsive dark dashboard with live pipeline metrics
- Kanban workflow for Saved, Applied, Screening, Interview, Offer, and Rejected stages
- Drag-and-drop stage updates with optimistic UI feedback
- Search by company, role, or location; filter by stage and work mode; sort by useful fields
- Create, edit, inspect, and delete applications from one validated form
- Salary ranges, location, work mode, employment type, links, contacts, deadlines, and notes
- Typed DTO-based REST API with consistent validation and error responses
- PostgreSQL for normal development and a zero-setup H2 demo profile
- Integration tests, TypeScript build checks, linting, and zero known production dependency vulnerabilities

## Project structure

```text
frontend/                                React + Vite + TypeScript client
src/main/java/com/jobtracker/jobtracker/
  config/                                CORS and demo data
  controller/                            REST endpoints
  dto/                                   Request/response contracts
  entity/                                JPA domain and typed enums
  exception/                             Consistent API errors
  repository/                            Spring Data persistence
  service/                               Business logic and analytics
src/test/                                H2-backed API integration tests
```

## Prerequisites

- Java 21
- Node.js 20+ and npm
- PostgreSQL 14+ for persistent development data (optional when using the demo profile)

## Quick demo — no PostgreSQL required

Open two terminals from the repository root.

**Terminal 1 — API with in-memory demo data**

```powershell
$env:SPRING_PROFILES_ACTIVE="demo"
.\mvnw.cmd spring-boot:run
```

**Terminal 2 — frontend**

```powershell
npm install --prefix frontend
npm run dev --prefix frontend
```

Open `http://localhost:5173`. If that port is occupied, Vite will print an alternate URL; ports 5173 and 5174 are allowed by default. The demo profile loads seven realistic opportunities and resets when the backend stops.

## Run with PostgreSQL

Create a database named `jobtracker`, then set environment variables before starting the API:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/jobtracker"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your-password"
.\mvnw.cmd spring-boot:run
```

| Variable | Default | Purpose |
|---|---|---|
| `FRONTEND_URL` | `http://localhost:5173,http://localhost:5174` | Comma-separated allowed frontend origins |
| `DEMO_DATA_ENABLED` | `false` | Seeds examples only when explicitly enabled and the jobs table is empty |
| `VITE_API_URL` | `http://localhost:9090/api` | Frontend API base URL |

Database credentials are never hardcoded in source control.

## Run with Neon serverless PostgreSQL

[Neon](https://neon.tech) is PostgreSQL-compatible, so it uses the same JPA entities and repositories. Create a Neon project, open **Connect**, and copy its connection details. Prefer the pooled hostname (it usually contains `-pooler`) for the application.

Set the Neon credentials in the current PowerShell session:

```powershell
$env:SPRING_PROFILES_ACTIVE="neon"
$env:DB_URL="jdbc:postgresql://YOUR-NEON-POOLER-HOST/neondb?sslmode=require"
$env:DB_USERNAME="YOUR_NEON_ROLE"
$env:DB_PASSWORD="YOUR_NEON_PASSWORD"
.\mvnw.cmd spring-boot:run
```

Important:

- Convert Neon's URL from `postgresql://...` to `jdbc:postgresql://...` when necessary.
- Keep `sslmode=require` in the JDBC URL.
- Do not commit the URL, username, or password. Neon connection strings contain secrets.
- The `neon` profile disables sample data by default and uses a small Hikari connection pool suitable for a serverless database.
- Hibernate currently uses `ddl-auto=update`, so it creates the `jobs` table on the first successful connection. For controlled production migrations, set `DB_DDL_AUTO=validate` after introducing Flyway or Liquibase.

To verify the connection after startup, open another terminal:

```powershell
Invoke-RestMethod http://localhost:9090/api/jobs/stats
```

### Load Neon credentials from `.env.local`

For repeatable local startup, copy the safe template and edit the ignored local file:

```powershell
Copy-Item .env.local.example .env.local
code .env.local
```

Replace every placeholder with your rotated Neon credentials, then run:

```powershell
.\run-backend.ps1
```

The launcher validates the required values without printing them. `.env.local` is ignored by Git; only `.env.local.example` is safe to commit.

Neon profile tuning variables:

| Variable | Default | Purpose |
|---|---|---|
| `DB_POOL_MAX_SIZE` | `5` | Maximum Hikari connections to Neon |
| `DB_POOL_MIN_IDLE` | `0` | Avoids holding unnecessary idle serverless connections |
| `DB_CONNECTION_TIMEOUT_MS` | `30000` | Maximum wait for a database connection |
| `DB_DDL_AUTO` | `update` | Hibernate schema behavior |

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/jobs` | List, search, filter, and sort jobs |
| `GET` | `/api/jobs/{id}` | Get one application |
| `POST` | `/api/jobs` | Create an application |
| `PUT` | `/api/jobs/{id}` | Update an application |
| `PATCH` | `/api/jobs/{id}/status` | Move an application through the pipeline |
| `DELETE` | `/api/jobs/{id}` | Delete an application |
| `GET` | `/api/jobs/stats` | Dashboard analytics and recent activity |

Example: `/api/jobs?query=engineer&status=INTERVIEW&workMode=REMOTE&sort=salaryMax,desc`

## Quality checks

```powershell
.\mvnw.cmd clean test
.\mvnw.cmd package
npm run build --prefix frontend
npm run lint --prefix frontend
npm audit --prefix frontend --omit=dev
```

On PowerShell, quote Maven properties that contain dots or colons. For example:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"
.\mvnw.cmd dependency:tree "-Dincludes=org.mockito:mockito-core"
```

## Technology

- Spring Boot Web MVC, Data JPA, Jakarta Validation
- PostgreSQL and H2
- React, TypeScript, Vite, and TanStack Query
- dnd-kit, Recharts, Lucide icons, and a custom responsive design system
