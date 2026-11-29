# Employee Registration and HR Management System

A student mini-project for managing employees and related HR records. The project uses a React frontend, an Express/Node.js API, and a MySQL database.

## Features

- Dashboard with employee, department, leave, and review summaries.
- Employee directory with search and status/department filters.
- Create, view, edit, and delete screens for employees, departments, positions, attendance, leave requests, and performance reviews.
- Reports for department payroll, attendance, leave requests, and performance ratings.
- CSV export for record lists.
- Input validation, MySQL constraints, and parameterized queries.
- Three MySQL views, ten example SQL queries, and a seed script with 60 employees.

## Technology

- React 18, Vite 6, JavaScript, CSS
- Node.js, Express 4
- MySQL 8.0.16 or later (the schema uses enforced `CHECK` constraints)
- `mysql2/promise` driver and `dotenv` for local configuration
- MySQL Workbench for running and inspecting database scripts

## Requirements

Install Node.js (20 LTS recommended) and MySQL Server. MySQL Workbench is recommended for the database setup. Start the MySQL service before running the API.

## Setup

Run these steps from the project root.

### 1. Create the database tables

Open `database/schema.sql` in MySQL Workbench, connect to your local MySQL server, and execute the script. It creates the `miniproj` database, six related tables, indexes, constraints, and three views.

The schema script is intended for a new/empty project database. It does not drop existing tables. If you already created these tables, do not rerun the create statements over them; use the existing schema or reset the database deliberately after backing up any data you need.

### 2. Configure the database connection

Copy the example environment file to `.env` in the project root:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set your own MySQL username and password:

```dotenv
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_local_mysql_password
DB_NAME=miniproj
```

Keep `.env` private. It is excluded by `.gitignore`; commit `.env.example`, which contains only a placeholder.

### 3. Install dependencies

```powershell
npm install
```

The root `package.json` uses npm workspaces to install the client and server dependencies together. Keep `package-lock.json` in source control so installs use the locked dependency versions.

### 4. Load optional sample data

```powershell
npm run seed
```

The seed script creates 6 departments, 8 positions, 60 employees, and related attendance, leave, and performance-review records. **Running the seed script clears and replaces the current project records** so that it can recreate the sample dataset. Skip it if you need to keep data already stored in `miniproj`.

### 5. Start the application

```powershell
npm run dev
```

This starts both development servers:

- React app: [http://localhost:5173](http://localhost:5173)
- Express API: [http://localhost:4000/api](http://localhost:4000/api)
- Database/API status: [http://localhost:4000/api/health](http://localhost:4000/api/health)

Vite proxies `/api` requests to the Express server on port 4000. If you change the Vite proxy configuration, restart the development servers.

To start the client and server in separate terminals instead, run each command from the project root:

```powershell
npm run dev -w server
```

```powershell
npm run dev -w client
```

## Useful commands

| Command | Purpose |
|---|---|
| `npm install` | Install all workspace dependencies. |
| `npm run dev` | Start the React development server and Express API together. |
| `npm run seed` | Replace current project records with the sample dataset. |
| `npm run build` | Create a production build of the React client in `client/dist`. |
| `npm start` | Start the Express API without the file watcher. |

## Project structure

```text
client/
  src/
    components/    Shared forms, record table, and status component
    config/        Page-resource aggregation and navigation
    lib/           Shared format helpers
    pages/         Each page and its page-specific fields/table columns
                   Dashboard, Employees, Departments, Positions,
                   Attendance, Leaves, Performance, Reports, Settings
  vite.config.js   React plugin and local API proxy
database/
  schema.sql       Database, table, constraint, index, and view DDL
  queries.sql      Ten example search and report queries
server/
  src/
    db.js          MySQL connection pool and root .env loading
    index.js       Express routes, validation, CRUD, and reports
    seed.js        Sample data generator (resets project records)
docs/
  project-report.md  Report draft, ER diagram, queries, and test template
```

## Database design

The six relational tables are:

1. `departments`
2. `positions`
3. `employees`
4. `attendance`
5. `leave_requests`
6. `performance_reviews`

`employees` also participates in self-referencing manager and reviewer relationships; these are foreign-key relationships and do not add separate tables.

The schema defines primary keys, foreign keys, unique employee codes and emails, valid status/rating/date/salary checks, and referential delete/update actions. Its views are `vw_employee_directory`, `vw_department_payroll`, and `vw_attendance_summary`. Detailed DDL and ER/schema documentation are in `database/schema.sql` and `docs/project-report.md`.

## API routes

| Route | Purpose |
|---|---|
| `GET /api/health` | Check MySQL connectivity and show row counts. |
| `GET /api/lookups` | Fetch department, position, and employee options for forms. |
| `GET /api/dashboard` | Fetch dashboard totals, payroll summary, and recent employees. |
| `GET /api/reports` | Fetch payroll, attendance, performance, and leave reports. |
| `GET /api/employees?q=&status=&dept_id=` | Search/filter employees. |
| `GET /api/departments` and other resource routes | List records for the selected module. |
| `POST /api/:resource` | Create a resource record. |
| `PUT /api/:resource/:id` | Update a resource record. |
| `DELETE /api/:resource/:id` | Delete a resource record. |

Supported resource names are `employees`, `departments`, `positions`, `attendance`, `leaves`, and `reviews`.

## SQL examples and report

Run `database/queries.sql` in MySQL Workbench to review the ten examples covering `SELECT`, `WHERE`, `ORDER BY`, `JOIN`, nested queries, aggregates, `GROUP BY`, and `HAVING`. The report draft is in `docs/project-report.md`. Add screenshots from your own running application and complete the test table with observed results before submission.

## Troubleshooting

- **API says it cannot connect to MySQL:** Confirm the MySQL service is running, the project-root `.env` values are correct, and the `miniproj` schema has been created.
- **Reports or tables show no rows:** Open Settings and check the database record counts. Add records through the UI or run `npm run seed` for sample data. The seed command replaces current project records.
- **Browser cannot reach the API:** Run `npm run dev` from the project root and keep both server processes running. The Vite proxy expects the API at `http://localhost:4000`.
- **Port is already in use:** Stop the other process using port 5173 or 4000, or update the relevant local configuration before starting again.
- **Database reports an empty date or check-constraint error:** Use valid ISO dates (`YYYY-MM-DD`) and values allowed by the table constraints.

## GitHub readiness and publishing

This folder currently has **no Git repository initialized**. Before publishing, review the files to be committed. `.gitignore` excludes `.env`, `node_modules`, `dist`, and coverage output; keep those exclusions in place. Do not commit a real database password, private employee data, or machine-specific environment files.

After creating an empty GitHub repository, these commands can initialize and push this project. Replace the URL with your own repository URL:

```powershell
git init
git add .
git status --short
```

Confirm `.env`, `node_modules`, and `client/dist` do not appear in the staged file list. Then commit and push:

```powershell
git commit -m "Prepare employee HR management project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

This project is configured for local academic demonstration. It does not include authentication or production deployment hardening; do not expose the API publicly with real employee data in its current form.
