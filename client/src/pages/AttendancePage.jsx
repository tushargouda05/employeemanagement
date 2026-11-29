import { Clock3 } from 'lucide-react';
import RecordPage from '../components/RecordPage.jsx';

export const attendanceResource = {
  id: 'attendance', title: 'Attendance', singularTitle: 'Attendance record', icon: Clock3,
  key: 'attendance_id', nameKey: 'full_name',
  fields: [
    ['emp_id', 'Employee', 'lookupEmp', true],
    ['work_date', 'Work date', 'date', true],
    ['check_in', 'Check in', 'time'],
    ['check_out', 'Check out', 'time'],
    ['status', 'Attendance status', 'select', true, ['Present', 'Absent', 'Half-Day', 'WFH']]
  ],
  columns: [['Employee', 'full_name'], ['Work date', 'work_date'], ['Check in', 'check_in'], ['Check out', 'check_out'], ['Status', 'status']]
};

export default function AttendancePage(props) {
  return <RecordPage {...props} resource={attendanceResource} />;
}
