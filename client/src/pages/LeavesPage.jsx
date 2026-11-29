import { CalendarDays } from 'lucide-react';
import RecordPage from '../components/RecordPage.jsx';

export const leaveResource = {
  id: 'leaves', title: 'Leave requests', singularTitle: 'Leave request', icon: CalendarDays,
  key: 'leave_id', nameKey: 'full_name',
  fields: [
    ['emp_id', 'Employee', 'lookupEmp', true],
    ['leave_type', 'Leave type', 'select', true, ['Annual', 'Casual', 'Sick', 'Unpaid']],
    ['start_date', 'Start date', 'date', true],
    ['end_date', 'End date', 'date', true],
    ['reason', 'Reason', 'textarea'],
    ['approval_status', 'Approval', 'select', true, ['Pending', 'Approved', 'Rejected']]
  ],
  columns: [['Employee', 'full_name'], ['Type', 'leave_type'], ['Start date', 'start_date'], ['End date', 'end_date'], ['Approval', 'approval_status']]
};

export default function LeavesPage(props) {
  return <RecordPage {...props} resource={leaveResource} />;
}
