USE miniproj;

-- 1. Search employees using name/code/email, department and status.
SELECT * FROM vw_employee_directory WHERE (full_name LIKE '%an%' OR emp_code LIKE '%an%' OR email LIKE '%an%') AND status='Active' ORDER BY full_name;

-- 2. Employee directory with department, title and manager (multi-table JOIN).
SELECT * FROM vw_employee_directory ORDER BY dept_name,full_name;

-- 3. Department headcount and payroll totals (aggregate + GROUP BY).
SELECT * FROM vw_department_payroll ORDER BY total_payroll DESC;

-- 4. Departments whose active average salary is above 50000 (HAVING).
SELECT d.dept_name,ROUND(AVG(e.current_salary),2) avg_salary FROM departments d JOIN employees e ON e.dept_id=d.dept_id WHERE e.status='Active' GROUP BY d.dept_id,d.dept_name HAVING AVG(e.current_salary)>50000 ORDER BY avg_salary DESC;

-- 5. Employees earning above the company average (nested query).
SELECT emp_code,full_name,current_salary FROM employees WHERE current_salary>(SELECT AVG(current_salary) FROM employees) ORDER BY current_salary DESC;

-- 6. Attendance totals by employee in a chosen date range.
SELECT e.emp_code,e.full_name,COUNT(*) work_days,SUM(a.status='Present') present_days,SUM(a.status='Absent') absent_days FROM employees e JOIN attendance a ON a.emp_id=e.emp_id WHERE a.work_date BETWEEN '2026-01-01' AND '2026-12-31' GROUP BY e.emp_id,e.emp_code,e.full_name ORDER BY absent_days DESC;

-- 7. Pending leave requests with employee and department details.
SELECT l.leave_id,e.full_name,d.dept_name,l.leave_type,l.start_date,l.end_date,l.reason FROM leave_requests l JOIN employees e ON e.emp_id=l.emp_id LEFT JOIN departments d ON d.dept_id=e.dept_id WHERE l.approval_status='Pending' ORDER BY l.start_date;

-- 8. Average performance score by department; show departments with 3+ reviews.
SELECT d.dept_name,ROUND(AVG(r.rating),2) avg_rating,COUNT(*) reviews FROM performance_reviews r JOIN employees e ON e.emp_id=r.emp_id LEFT JOIN departments d ON d.dept_id=e.dept_id GROUP BY d.dept_id,d.dept_name HAVING COUNT(*)>=3 ORDER BY avg_rating DESC;

-- 9. Employees with no performance review (nested query / NOT EXISTS).
SELECT e.emp_code,e.full_name FROM employees e WHERE NOT EXISTS (SELECT 1 FROM performance_reviews r WHERE r.emp_id=e.emp_id) ORDER BY e.full_name;

-- 10. Monthly attendance and leave activity counts.
SELECT activity_month,SUM(attendance_count) attendance_count,SUM(leave_count) leave_count FROM (SELECT DATE_FORMAT(work_date,'%Y-%m') activity_month,COUNT(*) attendance_count,0 leave_count FROM attendance GROUP BY DATE_FORMAT(work_date,'%Y-%m') UNION ALL SELECT DATE_FORMAT(start_date,'%Y-%m'),0,COUNT(*) FROM leave_requests GROUP BY DATE_FORMAT(start_date,'%Y-%m')) x GROUP BY activity_month ORDER BY activity_month;
