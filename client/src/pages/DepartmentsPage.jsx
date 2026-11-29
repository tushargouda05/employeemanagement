import { Building2 } from 'lucide-react';
import RecordPage from '../components/RecordPage.jsx';

export const departmentResource = {
  id: 'departments', title: 'Departments', singularTitle: 'Department', icon: Building2,
  key: 'dept_id', nameKey: 'dept_name',
  fields: [
    ['dept_name', 'Department name', 'text', true],
    ['location', 'Location', 'text'],
    ['hod_emp_id', 'Head of department', 'lookupEmp']
  ],
  columns: [['Department', 'dept_name'], ['Location', 'location'], ['Head of department', 'hod_name']]
};

export default function DepartmentsPage(props) {
  return <RecordPage {...props} resource={departmentResource} />;
}
