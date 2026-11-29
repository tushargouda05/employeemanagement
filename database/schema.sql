CREATE DATABASE IF NOT EXISTS miniproj CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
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
  CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES departments(dept_id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_emp_position FOREIGN KEY (position_id) REFERENCES positions(position_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_emp_manager FOREIGN KEY (manager_id) REFERENCES employees(emp_id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_emp_dept_status (dept_id,status), INDEX idx_emp_hire_date (hire_date)
);

ALTER TABLE departments ADD CONSTRAINT fk_dept_hod FOREIGN KEY (hod_emp_id) REFERENCES employees(emp_id) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id INT NOT NULL,
  work_date DATE NOT NULL,
  check_in TIME,
  check_out TIME,
  status VARCHAR(20) NOT NULL DEFAULT 'Present',
  CONSTRAINT uq_emp_work_date UNIQUE (emp_id,work_date),
  CONSTRAINT chk_att_status CHECK (status IN ('Present','Absent','Half-Day','WFH')),
  CONSTRAINT chk_att_time CHECK (check_out IS NULL OR check_in IS NULL OR check_out >= check_in),
  CONSTRAINT fk_att_emp FOREIGN KEY (emp_id) REFERENCES employees(emp_id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_att_date_status (work_date,status)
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
  CONSTRAINT chk_leave_status CHECK (approval_status IN ('Pending','Approved','Rejected')),
  CONSTRAINT fk_leave_emp FOREIGN KEY (emp_id) REFERENCES employees(emp_id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_leave_status_date (approval_status,start_date)
);

CREATE TABLE performance_reviews (
  review_id INT AUTO_INCREMENT PRIMARY KEY,
  emp_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  review_date DATE NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  comments TEXT,
  CONSTRAINT chk_perf_rating CHECK (rating >= 1.0 AND rating <= 5.0),
  CONSTRAINT fk_perf_emp FOREIGN KEY (emp_id) REFERENCES employees(emp_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_perf_reviewer FOREIGN KEY (reviewer_id) REFERENCES employees(emp_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_review_date_rating (review_date,rating)
);

CREATE OR REPLACE VIEW vw_employee_directory AS
SELECT e.emp_id,e.emp_code,e.full_name,e.email,e.phone,e.hire_date,e.current_salary,e.status,
       d.dept_name,p.title AS position_title,m.full_name AS manager_name
FROM employees e LEFT JOIN departments d ON d.dept_id=e.dept_id
LEFT JOIN positions p ON p.position_id=e.position_id LEFT JOIN employees m ON m.emp_id=e.manager_id;

CREATE OR REPLACE VIEW vw_department_payroll AS
SELECT d.dept_id,d.dept_name,COUNT(e.emp_id) AS employee_count,
       COALESCE(SUM(CASE WHEN e.status='Active' THEN e.current_salary ELSE 0 END),0) AS total_payroll,
       ROUND(AVG(CASE WHEN e.status='Active' THEN e.current_salary END),2) AS avg_active_salary
FROM departments d LEFT JOIN employees e ON e.dept_id=d.dept_id GROUP BY d.dept_id,d.dept_name;

CREATE OR REPLACE VIEW vw_attendance_summary AS
SELECT a.attendance_id,a.work_date,a.status,e.emp_id,e.emp_code,e.full_name,d.dept_name,a.check_in,a.check_out
FROM attendance a JOIN employees e ON e.emp_id=a.emp_id LEFT JOIN departments d ON d.dept_id=e.dept_id;
