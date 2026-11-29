import { BriefcaseBusiness, Building2, CalendarDays, Clock3, Star, Users } from 'lucide-react';

export const resources = {
  employees: { title: 'Employees', icon: Users, key: 'emp_id', fields: [['emp_code', 'Employee ID', 'text', true], ['full_name', 'Full name', 'text', true], ['email', 'Email address', 'email', true], ['phone', 'Phone', 'tel'], ['hire_date', 'Hire date', 'date', true], ['current_salary', 'Salary (₹)', 'number', true], ['status', 'Status', 'select', true, ['Active', 'On Leave', 'Terminated']], ['dept_id', 'Department', 'lookupDept'], ['position_id', 'Position', 'lookupPos'], ['manager_id', 'Manager', 'lookupEmp']] },
  departments: { title: 'Departments', icon: Building2, key: 'dept_id', fields: [['dept_name', 'Department name', 'text', true], ['location', 'Location', 'text'], ['hod_emp_id', 'Head of department', 'lookupEmp']] },
  positions: { title: 'Positions', icon: BriefcaseBusiness, key: 'position_id', fields: [['title', 'Job title', 'text', true], ['job_level', 'Job level', 'text', true], ['min_salary', 'Minimum salary (₹)', 'number', true], ['max_salary', 'Maximum salary (₹)', 'number', true]] },
  attendance: { title: 'Attendance', icon: Clock3, key: 'attendance_id', fields: [['emp_id', 'Employee', 'lookupEmp', true], ['work_date', 'Work date', 'date', true], ['check_in', 'Check in', 'time'], ['check_out', 'Check out', 'time'], ['status', 'Attendance status', 'select', true, ['Present', 'Absent', 'Half-Day', 'WFH']] ] },
  leaves: { title: 'Leave requests', icon: CalendarDays, key: 'leave_id', fields: [['emp_id', 'Employee', 'lookupEmp', true], ['leave_type', 'Leave type', 'select', true, ['Annual', 'Casual', 'Sick', 'Unpaid']], ['start_date', 'Start date', 'date', true], ['end_date', 'End date', 'date', true], ['reason', 'Reason', 'textarea'], ['approval_status', 'Approval', 'select', true, ['Pending', 'Approved', 'Rejected']]] },
  reviews: { title: 'Performance reviews', icon: Star, key: 'review_id', fields: [['emp_id', 'Employee', 'lookupEmp', true], ['reviewer_id', 'Reviewer', 'lookupEmp', true], ['review_date', 'Review date', 'date', true], ['rating', 'Rating (1–5)', 'number', true], ['comments', 'Comments', 'textarea']] }
};

export const navigation = [
  ['Overview', 'dashboard'], ['Employees', 'employees'], ['Departments', 'departments'],
  ['Positions', 'positions'], ['Attendance', 'attendance'], ['Leave requests', 'leaves'],
  ['Performance', 'reviews'], ['Reports', 'reports']
];
