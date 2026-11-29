# EMPLOYEE MANAGEMENT SYSTEM


> **Document formatting:** When transferring this report to Word, select Calibri (Body), 12 pt, use consistent heading styles, page numbers, and suitable margins. Print on both sides of the paper as instructed. Insert the screenshots listed in Section 5 and complete the actual-output fields in Section 6 after running the project. The architecture and ER diagrams can be rendered from the Mermaid blocks or redrawn neatly in the final printed copy.

## Abstract

The Employee Registration and HR Management System is a small web application for maintaining employee information and related human-resources records. It provides an administrative interface for employee registration, department and position management, attendance, leave requests, and performance reviews. The frontend is built with React. An Express application running on Node.js provides a REST API, and MySQL stores the normalized data. MySQL Workbench can be used to create and inspect the database.

The application demonstrates relational database design, primary and foreign keys, uniqueness and check constraints, CRUD operations, search and filtering, views, joins, nested queries, aggregate functions, grouping, and reporting across related tables. The included seed script generates 60 employee records along with related records, exceeding the minimum sample-record requirement. The report is designed as a practical description of the supplied project source; screenshots and test observations must be added from the student's own local run.

# 1. Introduction and Problem Statement

## 1.1 System Overview

Human-resources departments maintain information about employees, their jobs, departments, attendance, leave, and performance. These records are related. For example, an employee belongs to a department and may hold a position; attendance and leave records belong to an employee; a performance review has both an employee being reviewed and an employee acting as reviewer.

The Employee Registration and HR Management System brings these activities into one web application. An administrator can maintain records through forms and view summaries through the dashboard and reports. The system stores information in MySQL and uses foreign keys to keep related records consistent.

## 1.2 Problem Statement

When employee information is maintained in disconnected spreadsheets or paper forms, staff may encounter duplicate records, outdated contact details, inconsistent department names, and difficulty combining data for reports. Preparing a department payroll summary or finding leave requests may require manually comparing multiple files. There is also a risk that an attendance or review record will refer to a non-existent employee.

This project addresses these problems by providing a centralized employee database and an interface for maintaining related HR records. Database constraints help prevent invalid relationships and duplicate identifiers, while search and report screens make information easier to retrieve.

## 1.3 Objectives

The objectives of the system are:

1. Store employee identity, contact, hire, salary, status, department, position, and manager information.
2. Provide create, view, update, and delete operations for employees and related HR records.
3. Maintain departments and job positions as separate entities.
4. Record daily attendance, leave requests, and employee performance reviews.
5. Search employees by name, employee code, email, status, and department.
6. Display dashboard statistics and reports involving multiple related tables.
7. Enforce data integrity through primary keys, foreign keys, unique constraints, check constraints, and application validation.
8. Demonstrate SQL operations required for a relational database mini project.

# 2. Requirement Analysis and System Architecture

## 2.1 Functional Requirements

The system supports the following user operations:

| Module | Functional requirements |
|---|---|
| Dashboard | Display active employee count, department count, pending leave count, average review rating, department payroll summary, and recent employee additions. |
| Employees | Add, view, edit, and delete employee records. Search by name, employee code, or email. Filter by status and department. |
| Departments | Add, view, edit, and delete departments. Store department location and optionally assign a head of department. |
| Positions | Add, view, edit, and delete job positions. Store job level and minimum/maximum salary range. |
| Attendance | Record and maintain an employee's work date, check-in, check-out, and attendance status. |
| Leave requests | Record and maintain leave type, start and end dates, reason, and approval status. |
| Performance reviews | Record and maintain the employee reviewed, reviewer, review date, rating, and comments. |
| Reports | Show payroll by department, attendance activity, performance averages, and leave requests with employee and department details. Filter performance and leave reports. |
| Validation | Check required form values and relevant salary, rating, and date ranges in the frontend and API. MySQL enforces database constraints. |
| Export | Export the currently displayed record list as a CSV file. |

The system is intended for a local academic demonstration. It does not currently implement user login, role-based permissions, or a production authentication service.

## 2.2 Non-functional Requirements

- **Data integrity:** Use MySQL keys, unique constraints, checks, and foreign keys.
- **Usability:** Provide a consistent navigation structure, forms, tables, search filters, and readable feedback.
- **Maintainability:** Keep frontend pages in separate files and share common form, table, and status components.
- **Security basics:** Use parameterized SQL values and keep the database password in a local `.env` file excluded from source control.
- **Portability:** Run the frontend, API, and MySQL database locally on a computer with Node.js and MySQL installed.

## 2.3 System Stack

| Component | Technology / version |
|---|---|
| Frontend library | React 18 |
| Frontend build tool | Vite 6 with `@vitejs/plugin-react` |
| Frontend language | JavaScript and JSX, with CSS |
| Backend runtime | Node.js (LTS recommended) |
| Backend framework | Express 4 |
| Database | MySQL 8.x; MySQL Workbench is used as the database client |
| Node.js database driver | `mysql2/promise` |
| Environment configuration | `dotenv` |
| API format | JSON over HTTP using REST-style endpoints |

MySQL Server is the database engine. MySQL Workbench is a graphical administration tool and is not itself the database server. The application's connection settings are read from the project-root `.env` file.

## 2.4 System Block Diagram

```mermaid
flowchart LR
    U[Administrator] --> UI[React frontend<br/>Vite development server<br/>localhost:5173]
    UI -->|HTTP requests and JSON responses| API[Express REST API<br/>Node.js<br/>localhost:4000]
    API -->|mysql2/promise<br/>parameterized SQL| DB[(MySQL Server<br/>Database: miniproj)]
    DB --> API
    API --> UI
    UI --> U
    WB[MySQL Workbench] -. schema creation and inspection .-> DB
```

The administrator uses the React interface. The frontend sends HTTP requests to Express. Express validates the submitted values and uses the MySQL driver to execute parameterized SQL. MySQL returns rows or an operation result, which the API sends to the frontend as JSON. MySQL Workbench is used to run the DDL script, inspect tables, and run example queries.

## 2.5 Main API Operations

The Express API uses the `/api` prefix. Examples include:

| Method and route | Purpose |
|---|---|
| `GET /api/health` | Check database connectivity and report record counts. |
| `GET /api/dashboard` | Return dashboard totals, payroll by department, and recent employees. |
| `GET /api/lookups` | Return department, position, and employee options for forms. |
| `GET /api/employees?q=...&status=...&dept_id=...` | Search and filter the employee directory. |
| `GET /api/reports` | Return payroll, attendance, performance, and leave report data. |
| `POST /api/:resource` | Insert a supported resource record. |
| `PUT /api/:resource/:id` | Update a supported resource record. |
| `DELETE /api/:resource/:id` | Delete a supported resource record. |

# 3. Database Design

## 3.1 Entities and Relationships

The database contains six tables/entities: `departments`, `positions`, `employees`, `attendance`, `leave_requests`, and `performance_reviews`. `employees` contains a self-referencing manager relationship and is referenced in both subject and reviewer roles in performance reviews. A department may optionally identify one employee as its head.

The principal relationships and cardinalities are:

- One department can contain zero or many employees; each employee has zero or one department.
- One position can be assigned to zero or many employees; each employee has zero or one position.
- One employee can manage zero or many employees; each employee has zero or one manager.
- One employee can head zero or one department; each department has zero or one head.
- One employee can have zero or many attendance records, leave requests, and performance reviews.
- One employee can review zero or many performance reviews; each review has one reviewer and one subject employee.

### ER Diagram

```mermaid
erDiagram
    DEPARTMENTS {
        INT dept_id PK
        VARCHAR dept_name UK
        VARCHAR location
        INT hod_emp_id FK
        TIMESTAMP created_at
    }
    POSITIONS {
        INT position_id PK
        VARCHAR title UK
        VARCHAR job_level
        DECIMAL min_salary
        DECIMAL max_salary
    }
    EMPLOYEES {
        INT emp_id PK
        VARCHAR emp_code UK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR phone
        DATE hire_date
        DECIMAL current_salary
        VARCHAR status
        INT dept_id FK
        INT position_id FK
        INT manager_id FK
    }
    ATTENDANCE {
        INT attendance_id PK
        INT emp_id FK
        DATE work_date
        TIME check_in
        TIME check_out
        VARCHAR status
    }
    LEAVE_REQUESTS {
        INT leave_id PK
        INT emp_id FK
        VARCHAR leave_type
        DATE start_date
        DATE end_date
        VARCHAR reason
        VARCHAR approval_status
    }
    PERFORMANCE_REVIEWS {
        INT review_id PK
        INT emp_id FK
        INT reviewer_id FK
        DATE review_date
        DECIMAL rating
        TEXT comments
    }
    DEPARTMENTS o|--o{ EMPLOYEES : contains
    POSITIONS o|--o{ EMPLOYEES : assigned_to
    EMPLOYEES o|--o{ EMPLOYEES : manages
    EMPLOYEES o|--o| DEPARTMENTS : heads
    EMPLOYEES ||--o{ ATTENDANCE : has
    EMPLOYEES ||--o{ LEAVE_REQUESTS : submits
    EMPLOYEES ||--o{ PERFORMANCE_REVIEWS : receives
    EMPLOYEES ||--o{ PERFORMANCE_REVIEWS : reviews
```

**Notation:** `PK` is primary key, `FK` is foreign key, and `UK` is a unique key. The `o|` and `o{` markers represent optional one and optional many; `||` represents exactly one.

## 3.2 Relational Schema and Constraints

`NOT NULL` is shown as **No** in the Nullable column. Unless noted otherwise, each table uses InnoDB and an integer auto-increment primary key.

### Table: `departments`

| Column | Data type | Nullable | Key / rule |
|---|---|---:|---|
| `dept_id` | `INT AUTO_INCREMENT` | No | PK |
| `dept_name` | `VARCHAR(100)` | No | UNIQUE |
| `location` | `VARCHAR(100)` | Yes | — |
| `hod_emp_id` | `INT` | Yes | FK → `employees.emp_id`; `ON DELETE SET NULL`, `ON UPDATE CASCADE` |
| `created_at` | `TIMESTAMP` | No | `DEFAULT CURRENT_TIMESTAMP` |

### Table: `positions`

| Column | Data type | Nullable | Key / rule |
|---|---|---:|---|
| `position_id` | `INT AUTO_INCREMENT` | No | PK |
| `title` | `VARCHAR(100)` | No | UNIQUE |
| `job_level` | `VARCHAR(30)` | No | — |
| `min_salary` | `DECIMAL(10,2)` | No | CHECK `min_salary > 0` |
| `max_salary` | `DECIMAL(10,2)` | No | CHECK `max_salary >= min_salary` |

### Table: `employees`

| Column | Data type | Nullable | Key / rule |
|---|---|---:|---|
| `emp_id` | `INT AUTO_INCREMENT` | No | PK |
| `emp_code` | `VARCHAR(20)` | No | UNIQUE |
| `full_name` | `VARCHAR(120)` | No | — |
| `email` | `VARCHAR(120)` | No | UNIQUE |
| `phone` | `VARCHAR(20)` | Yes | — |
| `hire_date` | `DATE` | No | — |
| `current_salary` | `DECIMAL(10,2)` | No | CHECK `current_salary > 0` |
| `status` | `VARCHAR(20)` | No | DEFAULT `Active`; CHECK in `Active`, `On Leave`, `Terminated` |
| `dept_id` | `INT` | Yes | FK → `departments.dept_id`; `ON DELETE SET NULL`, `ON UPDATE CASCADE` |
| `position_id` | `INT` | Yes | FK → `positions.position_id`; `ON DELETE RESTRICT`, `ON UPDATE CASCADE` |
| `manager_id` | `INT` | Yes | Self-FK → `employees.emp_id`; `ON DELETE SET NULL`, `ON UPDATE CASCADE` |

Indexes are defined on `(dept_id, status)` and `hire_date` to support common filtering.

### Table: `attendance`

| Column | Data type | Nullable | Key / rule |
|---|---|---:|---|
| `attendance_id` | `INT AUTO_INCREMENT` | No | PK |
| `emp_id` | `INT` | No | FK → `employees.emp_id`; `ON DELETE CASCADE`, `ON UPDATE CASCADE` |
| `work_date` | `DATE` | No | Part of UNIQUE `(emp_id, work_date)` |
| `check_in` | `TIME` | Yes | — |
| `check_out` | `TIME` | Yes | CHECK checkout is not earlier than check-in when both exist |
| `status` | `VARCHAR(20)` | No | DEFAULT `Present`; CHECK in `Present`, `Absent`, `Half-Day`, `WFH` |

An additional index on `(work_date, status)` supports date and status reports.

### Table: `leave_requests`

| Column | Data type | Nullable | Key / rule |
|---|---|---:|---|
| `leave_id` | `INT AUTO_INCREMENT` | No | PK |
| `emp_id` | `INT` | No | FK → `employees.emp_id`; `ON DELETE CASCADE`, `ON UPDATE CASCADE` |
| `leave_type` | `VARCHAR(30)` | No | — |
| `start_date` | `DATE` | No | — |
| `end_date` | `DATE` | No | CHECK `end_date >= start_date` |
| `reason` | `VARCHAR(255)` | Yes | — |
| `approval_status` | `VARCHAR(20)` | No | DEFAULT `Pending`; CHECK in `Pending`, `Approved`, `Rejected` |

An additional index on `(approval_status, start_date)` supports status and date filtering.

### Table: `performance_reviews`

| Column | Data type | Nullable | Key / rule |
|---|---|---:|---|
| `review_id` | `INT AUTO_INCREMENT` | No | PK |
| `emp_id` | `INT` | No | FK → `employees.emp_id`; `ON DELETE CASCADE`, `ON UPDATE CASCADE` |
| `reviewer_id` | `INT` | No | FK → `employees.emp_id`; `ON DELETE RESTRICT`, `ON UPDATE CASCADE` |
| `review_date` | `DATE` | No | — |
| `rating` | `DECIMAL(2,1)` | No | CHECK from 1.0 through 5.0 |
| `comments` | `TEXT` | Yes | — |

## 3.3 Referential Integrity and Delete Behavior

Deleting an employee cascades to that employee's attendance, leave, and received review rows. An employee referenced as a reviewer cannot be deleted while those review rows exist (`RESTRICT`). If a department is deleted, its employees' `dept_id` becomes NULL; if a position is assigned to any employee, deleting that position is restricted. If an employee who is a manager or department head is deleted, the manager or head reference is set to NULL. Updates to referenced keys cascade.

## 3.4 Normalization Proof (Third Normal Form)

The schema is designed to satisfy 3NF:

1. **First Normal Form (1NF):** Each field contains one value; repeating attendance, leave, and review data is stored as separate rows rather than repeating groups in an employee row.
2. **Second Normal Form (2NF):** Every table has a single-column primary key. Therefore, no non-key column depends on only part of a composite primary key.
3. **Third Normal Form (3NF):** Non-key attributes describe the key of their own table. Department name and location are stored in `departments`; title and salary range are in `positions`; employee details are in `employees`; date/status/reason/rating attributes are in their corresponding event tables. Department names, position titles, employee names, and salaries are not copied into attendance, leave, or review records. No non-key attribute in the modeled relations is used to determine another non-key attribute.

The employee-directory, payroll, and attendance summary views derive joined or aggregated data at query time. This avoids storing duplicated department names and computed payroll totals on employee or event rows.

# 4. Implementation Details

## 4.1 Project Files

| File / directory | Purpose |
|---|---|
| `database/schema.sql` | Creates the database, six tables, constraints, indexes, and three views. |
| `database/queries.sql` | Contains ten example search and reporting queries. |
| `server/src/index.js` | Defines the Express API, validation, reporting, and CRUD endpoints. |
| `server/src/db.js` | Creates the MySQL connection pool using root `.env` settings. |
| `server/src/seed.js` | Inserts the deterministic sample dataset. |
| `client/src/pages/` | Separate React page modules for Dashboard, Employees, Departments, Positions, Attendance, Leaves, Performance, Reports, and Settings. |
| `client/src/components/` | Shared record page, form modal, table, and status badge. |
| `.env.example` | Example local MySQL connection settings. Copy to `.env` and set the local password. |

## 4.2 DDL Scripts and Views

The complete executable DDL is in `database/schema.sql`. The following excerpts show the principal table definitions and key constraints. Run the complete schema file in MySQL Workbench on a new `miniproj` database before starting the API.

```sql
CREATE DATABASE IF NOT EXISTS miniproj
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE miniproj;

CREATE TABLE departments (
  dept_id INT AUTO_INCREMENT PRIMARY KEY,
  dept_name VARCHAR(100) NOT NULL UNIQUE,
  location VARCHAR(100),
  hod_emp_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE positions (
  position_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL UNIQUE,
  job_level VARCHAR(30) NOT NULL,
  min_salary DECIMAL(10,2) NOT NULL,
  max_salary DECIMAL(10,2) NOT NULL,
  CONSTRAINT chk_pos_min_salary CHECK (min_salary > 0),
  CONSTRAINT chk_pos_salary_range CHECK (max_salary >= min_salary)
);

CREATE TABLE employees (
  emp_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_code VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(20),
  hire_date DATE NOT NULL,
  current_salary DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Active',
  dept_id INT NULL,
  position_id INT NULL,
  manager_id INT NULL,
  CONSTRAINT chk_emp_salary CHECK (current_salary > 0),
  CONSTRAINT chk_emp_status CHECK (status IN ('Active','On Leave','Terminated')),
  CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id)
    REFERENCES departments(dept_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_emp_position FOREIGN KEY (position_id)
    REFERENCES positions(position_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_emp_manager FOREIGN KEY (manager_id)
    REFERENCES employees(emp_id) ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE departments
  ADD CONSTRAINT fk_dept_hod FOREIGN KEY (hod_emp_id)
  REFERENCES employees(emp_id) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id INT NOT NULL,
  work_date DATE NOT NULL,
  check_in TIME,
  check_out TIME,
  status VARCHAR(20) NOT NULL DEFAULT 'Present',
  CONSTRAINT uq_emp_work_date UNIQUE (emp_id, work_date),
  CONSTRAINT chk_att_status CHECK (status IN ('Present','Absent','Half-Day','WFH')),
  CONSTRAINT chk_att_time CHECK (
    check_out IS NULL OR check_in IS NULL OR check_out >= check_in
  ),
  CONSTRAINT fk_att_emp FOREIGN KEY (emp_id)
    REFERENCES employees(emp_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE leave_requests (
  leave_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id INT NOT NULL,
  leave_type VARCHAR(30) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason VARCHAR(255),
  approval_status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  CONSTRAINT chk_leave_dates CHECK (end_date >= start_date),
  CONSTRAINT chk_leave_status CHECK (
    approval_status IN ('Pending','Approved','Rejected')
  ),
  CONSTRAINT fk_leave_emp FOREIGN KEY (emp_id)
    REFERENCES employees(emp_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE performance_reviews (
  review_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  review_date DATE NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  comments TEXT,
  CONSTRAINT chk_perf_rating CHECK (rating >= 1.0 AND rating <= 5.0),
  CONSTRAINT fk_perf_emp FOREIGN KEY (emp_id)
    REFERENCES employees(emp_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_perf_reviewer FOREIGN KEY (reviewer_id)
    REFERENCES employees(emp_id) ON DELETE RESTRICT ON UPDATE CASCADE
);
```

The `attendance`, `leave_requests`, and `performance_reviews` tables are defined above. The complete `database/schema.sql` also creates their supporting indexes and the three views described below.

### Database Views

The project creates these three views:

1. **`vw_employee_directory`** joins employees to department, position, and manager names.
2. **`vw_department_payroll`** groups employees by department and calculates headcount, active payroll total, and average active salary.
3. **`vw_attendance_summary`** adds employee code/name and department to each attendance row.

Example view definition:

```sql
CREATE OR REPLACE VIEW vw_department_payroll AS
SELECT d.dept_id, d.dept_name,
       COUNT(e.emp_id) AS employee_count,
       COALESCE(SUM(CASE WHEN e.status='Active'
                         THEN e.current_salary ELSE 0 END), 0) AS total_payroll,
       ROUND(AVG(CASE WHEN e.status='Active'
                      THEN e.current_salary END), 2) AS avg_active_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.dept_name;
```

## 4.3 Sample Data Population

The sample-data generator is `server/src/seed.js`. From the project root, run:

```bash
npm run seed
```

The script generates 6 departments, 8 positions, and 60 employees, then creates attendance, leave, and performance-review rows for a portion of those employees. The employee count alone meets the minimum 50-record target. The script resets the project tables before inserting its sample dataset, so it is intended for initial demonstration setup and replaces existing project records when run.

Example DML statements used to populate the normalized tables are:

```sql
INSERT INTO departments (dept_name, location)
VALUES ('Engineering', 'Bengaluru');

INSERT INTO positions (title, job_level, min_salary, max_salary)
VALUES ('Software Engineer', 'L2', 45000, 100000);

INSERT INTO employees
  (emp_code, full_name, email, hire_date, current_salary, status, dept_id, position_id)
VALUES
  ('EMP001', 'Aarav Sharma', 'employee1@example.com', '2021-01-01',
   68000, 'Active', 1, 1);
```

The seed program repeats parameterized insert statements to generate the complete 60-employee dataset and related records.

## 4.4 Ten Key SQL Queries and Business Purpose

The complete query set is in `database/queries.sql`. These examples demonstrate the required SQL operations.

### Query 1: Search active employees by a text term

```sql
SELECT *
FROM vw_employee_directory
WHERE (full_name LIKE '%an%'
       OR emp_code LIKE '%an%'
       OR email LIKE '%an%')
  AND status = 'Active'
ORDER BY full_name;
```

**Purpose:** Finds employees matching a partial name, employee code, or email and orders the results by name.

### Query 2: Display employee details with related names

```sql
SELECT *
FROM vw_employee_directory
ORDER BY dept_name, full_name;
```

**Purpose:** Displays the employee directory with department, position, and manager details using the joined view.

### Query 3: Compare department headcount and payroll

```sql
SELECT *
FROM vw_department_payroll
ORDER BY total_payroll DESC;
```

**Purpose:** Summarizes employee count and active payroll for each department.

### Query 4: Find departments whose active average salary exceeds a threshold

```sql
SELECT d.dept_name, ROUND(AVG(e.current_salary), 2) AS avg_salary
FROM departments d
JOIN employees e ON e.dept_id = d.dept_id
WHERE e.status = 'Active'
GROUP BY d.dept_id, d.dept_name
HAVING AVG(e.current_salary) > 50000
ORDER BY avg_salary DESC;
```

**Purpose:** Identifies departments with an active employee average salary above ₹50,000.

### Query 5: Find employees paid above the company average

```sql
SELECT emp_code, full_name, current_salary
FROM employees
WHERE current_salary > (SELECT AVG(current_salary) FROM employees)
ORDER BY current_salary DESC;
```

**Purpose:** Uses a nested aggregate query to compare each employee's salary with the company average.

### Query 6: Summarize attendance over a date range

```sql
SELECT e.emp_code, e.full_name,
       COUNT(*) AS work_days,
       SUM(a.status = 'Present') AS present_days,
       SUM(a.status = 'Absent') AS absent_days
FROM employees e
JOIN attendance a ON a.emp_id = e.emp_id
WHERE a.work_date BETWEEN '2026-01-01' AND '2026-12-31'
GROUP BY e.emp_id, e.emp_code, e.full_name
ORDER BY absent_days DESC;
```

**Purpose:** Counts each employee's total, present, and absent attendance entries in the selected date range.

### Query 7: List pending leave requests with employee and department

```sql
SELECT l.leave_id, e.full_name, d.dept_name, l.leave_type,
       l.start_date, l.end_date, l.reason
FROM leave_requests l
JOIN employees e ON e.emp_id = l.emp_id
LEFT JOIN departments d ON d.dept_id = e.dept_id
WHERE l.approval_status = 'Pending'
ORDER BY l.start_date;
```

**Purpose:** Gives an administrator a chronological list of pending requests with the employee's department.

### Query 8: Calculate review averages by department

```sql
SELECT d.dept_name, ROUND(AVG(r.rating), 2) AS avg_rating,
       COUNT(*) AS reviews
FROM performance_reviews r
JOIN employees e ON e.emp_id = r.emp_id
LEFT JOIN departments d ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
HAVING COUNT(*) >= 3
ORDER BY avg_rating DESC;
```

**Purpose:** Compares average performance ratings by department and excludes departments with fewer than three reviews.

### Query 9: Find employees without a performance review

```sql
SELECT e.emp_code, e.full_name
FROM employees e
WHERE NOT EXISTS (
  SELECT 1
  FROM performance_reviews r
  WHERE r.emp_id = e.emp_id
)
ORDER BY e.full_name;
```

**Purpose:** Uses a correlated nested query to identify employees who have not yet received a review.

### Query 10: Compare monthly attendance and leave activity

```sql
SELECT activity_month,
       SUM(attendance_count) AS attendance_count,
       SUM(leave_count) AS leave_count
FROM (
  SELECT DATE_FORMAT(work_date, '%Y-%m') AS activity_month,
         COUNT(*) AS attendance_count, 0 AS leave_count
  FROM attendance
  GROUP BY DATE_FORMAT(work_date, '%Y-%m')
  UNION ALL
  SELECT DATE_FORMAT(start_date, '%Y-%m'), 0, COUNT(*)
  FROM leave_requests
  GROUP BY DATE_FORMAT(start_date, '%Y-%m')
) AS monthly_activity
GROUP BY activity_month
ORDER BY activity_month;
```

**Purpose:** Combines monthly attendance and leave totals into one activity report using a derived table and aggregate functions.

# 5. Frontend and UI Integration

## 5.1 Frontend Pages and Forms

The frontend is organized into separate page files under `client/src/pages/`. Shared forms and tables are in `client/src/components/`.

| Screen / form | Description | Screenshot to insert |
|---|---|---|
| Dashboard | Displays active employees, departments, pending leave, average review rating, payroll by department, quick actions, and recent employees. | **Figure 1:** Dashboard screenshot |
| Employee form | Collects employee code, name, email, phone, hire date, salary, status, department, position, and manager. Supports create and update. | **Figure 2:** Add/edit employee form |
| Department form | Collects department name, location, and optional head of department. | **Figure 3:** Add/edit department form |
| Position form | Collects title, job level, and minimum/maximum salary range. | **Figure 4:** Add/edit position form |
| Attendance form | Collects employee, work date, check-in, check-out, and attendance status. | **Figure 5:** Attendance form |
| Leave request form | Collects employee, leave type, start/end dates, reason, and approval status. | **Figure 6:** Leave form |
| Performance review form | Collects employee, reviewer, review date, rating, and comments. | **Figure 7:** Performance review form |
| Reports page | Shows payroll, attendance, performance, and leave reports that join related tables. | **Figure 8:** Reports page |

The project contains more than the five mandatory forms: employees, departments, positions, attendance, leaves, and performance reviews. The record list pages provide edit and delete actions. The employee page has a multi-criteria text search plus status and department filters. Record lists can be exported as CSV.

## 5.2 CRUD Demonstration

Use these steps for the demonstration and capture screenshots:

1. **Create:** Open Employees, choose Add Employee, complete required fields, and save. Capture the form and the new employee row.
2. **Read:** Search for the employee by employee code or name. Capture the matching result and related department/position values.
3. **Update:** Edit the employee's status or phone number and save. Capture the updated row.
4. **Delete:** Delete a test employee that is not being referenced as a reviewer. Confirm the row disappears. Related attendance, leave, and received review rows are configured to cascade.
5. Repeat create/update/delete for at least one related module such as departments or leave requests.

## 5.3 Validation Demonstration

Capture the following validation messages in the final submitted report:

- Submit the employee form without a required name or employee code. The browser's required-field validation should prevent submission.
- Submit a duplicate employee code or email. MySQL's UNIQUE constraint rejects the duplicate, and the API returns a duplicate-value message.
- Enter a zero/negative salary, a position maximum salary below the minimum, a review rating outside 1–5, or a leave end date before its start date. The frontend and/or API rejects the invalid input.
- Submit a foreign key referring to a missing employee. MySQL rejects the relationship and the API returns a relationship-conflict message.

**Screenshot placeholders:** Figure 9 – required field validation; Figure 10 – duplicate employee code/email; Figure 11 – invalid salary/rating/date.

# 6. Testing and Validation

Testing must be performed against the student's local MySQL instance and running application. The “Actual output” and “Result” columns below are deliberately left for observed results; replace them after executing each test. Do not mark a case as passed based only on its expected result.

| Test ID | Input / action | Expected output | Actual output (fill after run) | Result |
|---|---|---|---|---|
| T01 | Start MySQL and the API; open Settings | API and database show connected | ____________________ | Pending |
| T02 | Add a valid department | Department is saved and appears in the list | ____________________ | Pending |
| T03 | Add an employee with unique required values and valid foreign keys | Employee is saved and appears in employee search | ____________________ | Pending |
| T04 | Submit employee form with required values missing | Browser prevents submission and indicates the missing field | ____________________ | Pending |
| T05 | Reuse an existing employee code or email | API/database rejects duplicate and shows a readable message | ____________________ | Pending |
| T06 | Submit salary at zero or below | Validation rejects the employee record | ____________________ | Pending |
| T07 | Edit an employee's department or status | Updated value is shown after save | ____________________ | Pending |
| T08 | Delete a test employee not restricted as a reviewer | Employee row is removed; dependent attendance/leave/received review rows cascade | ____________________ | Pending |
| T09 | Search by a partial employee name and filter by status/department | Only matching employee rows are displayed | ____________________ | Pending |
| T10 | Create attendance for the same employee and date twice | Unique `(emp_id, work_date)` constraint rejects the duplicate | ____________________ | Pending |
| T11 | Create a leave request where end date precedes start date | Frontend/API/database validation rejects the request | ____________________ | Pending |
| T12 | Open Reports after inserting related records | Payroll, attendance, leave, and/or review data appears with related employee/department names | ____________________ | Pending |
| T13 | Request a nonexistent employee foreign key | Database rejects it and API reports a relationship conflict | ____________________ | Pending |
| T14 | Run the sample seed script on an empty project database | 6 departments, 8 positions, 60 employees, and related event data are inserted | ____________________ | Pending |

## 6.1 Error Handling

The frontend displays API error messages as notifications and gives empty screens a helpful message. The API validates required fields and selected ranges before executing writes. Database constraints remain the final integrity check. The API maps duplicate-key failures to HTTP 409, foreign-key conflicts to HTTP 409, invalid request data to HTTP 400, missing records to HTTP 404, and unexpected failures to a generic HTTP 500 response. SQL input values are parameterized through `mysql2` to reduce SQL-injection risk.

## 6.2 Test Execution Notes

1. Run `database/schema.sql` in Workbench against the intended MySQL server.
2. Place the correct `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` values in the project-root `.env` file.
3. Run `npm install`, then `npm run seed` if sample data is required. The seed command clears and replaces existing project records.
4. Run `npm run dev` from the project root. Use the app at `http://localhost:5173` and the API at `http://localhost:4000/api`.
5. Run each test and record the actual message/output, date, and pass/fail outcome. Capture validation and CRUD evidence screenshots.

# 7. Conclusion and Future Enhancements

## 7.1 Conclusion

The Employee Registration and HR Management System provides a centralized demonstration application for employee and related HR information. It includes six relational tables, primary and foreign keys, checks, unique constraints, three database views, sample-data generation for 60 employees, and multiple related-table reports. The React frontend provides separate pages for dashboard, employees, departments, positions, attendance, leave requests, performance reviews, reports, and settings. The Express API connects those pages to MySQL and implements CRUD operations, validation, search, filtering, and reporting queries.

The project demonstrates the main database concepts required for the mini project: entity relationships, relational mapping, normalization, DDL and DML, primary and foreign keys, `INSERT`, `UPDATE`, `DELETE`, `SELECT`, `WHERE`, `ORDER BY`, `JOIN`, nested queries, aggregate functions, `GROUP BY`, and `HAVING`.

## 7.2 Future Enhancements

1. Add secure login, password hashing, role-based permissions, and an audit trail for administrative changes.
2. Add configurable leave balances, approval workflows, email/in-app notifications, and calendar integration.
3. Add pagination, advanced report filters, scheduled exports, and deployment configuration for a larger organization.

## References

- MySQL 8.x Reference Manual: https://dev.mysql.com/doc/refman/8.0/en/
- React documentation: https://react.dev/
- Express documentation: https://expressjs.com/
- Vite documentation: https://vite.dev/

