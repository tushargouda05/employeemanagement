import { Users } from 'lucide-react';
import RecordPage from '../components/RecordPage.jsx';

export const employeeResource = {
  id: 'employees',
  title: 'Employees',
  singularTitle: 'Employee',
  icon: Users,
  key: 'emp_id',
  nameKey: 'full_name',
  fields: [
    ['emp_code', 'Employee ID', 'text', true],
    ['full_name', 'Full name', 'text', true],
    ['email', 'Email address', 'email', true],
    ['phone', 'Phone', 'tel'],
    ['hire_date', 'Hire date', 'date', true],
    ['current_salary', 'Salary (₹)', 'number', true],
    ['status', 'Status', 'select', true, ['Active', 'On Leave', 'Terminated']],
    ['dept_id', 'Department', 'lookupDept'],
    ['position_id', 'Position', 'lookupPos'],
    ['manager_id', 'Manager', 'lookupEmp']
  ],
  columns: [
    ['Employee', 'person'], ['Department', 'dept_name'], ['Position', 'position_title'],
    ['Hire date', 'hire_date'], ['Salary', 'current_salary'], ['Status', 'status']
  ]
};

export default function EmployeesPage(props) {
  return <RecordPage {...props} resource={employeeResource} />;
}
