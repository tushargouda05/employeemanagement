import { employeeResource } from '../pages/EmployeesPage.jsx';
import { departmentResource } from '../pages/DepartmentsPage.jsx';
import { positionResource } from '../pages/PositionsPage.jsx';
import { attendanceResource } from '../pages/AttendancePage.jsx';
import { leaveResource } from '../pages/LeavesPage.jsx';
import { reviewResource } from '../pages/PerformancePage.jsx';

export const resources = {
  employees: employeeResource,
  departments: departmentResource,
  positions: positionResource,
  attendance: attendanceResource,
  leaves: leaveResource,
  reviews: reviewResource
};

export const navigation = [
  ['Overview', 'dashboard'],
  ['Employees', 'employees'],
  ['Departments', 'departments'],
  ['Positions', 'positions'],
  ['Attendance', 'attendance'],
  ['Leave requests', 'leaves'],
  ['Performance', 'reviews'],
  ['Reports', 'reports']
];
