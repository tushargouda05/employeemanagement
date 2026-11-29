import { Pencil, Search, Star, Trash2 } from 'lucide-react';
import Status from './Status.jsx';
import { resources } from '../config/resources.js';
import { money, shortDate } from '../lib/format.js';

const columnsByPage = {
  employees: [['Employee', 'person'], ['Department', 'dept_name'], ['Position', 'position_title'], ['Hire date', 'hire_date'], ['Salary', 'current_salary'], ['Status', 'status']],
  departments: [['Department', 'dept_name'], ['Location', 'location'], ['Head of department', 'hod_name']],
  positions: [['Job title', 'title'], ['Level', 'job_level'], ['Minimum salary', 'min_salary'], ['Maximum salary', 'max_salary']],
  attendance: [['Employee', 'full_name'], ['Work date', 'work_date'], ['Check in', 'check_in'], ['Check out', 'check_out'], ['Status', 'status']],
  leaves: [['Employee', 'full_name'], ['Type', 'leave_type'], ['Start date', 'start_date'], ['End date', 'end_date'], ['Approval', 'approval_status']],
  reviews: [['Employee', 'employee_name'], ['Reviewer', 'reviewer_name'], ['Review date', 'review_date'], ['Rating', 'rating'], ['Comments', 'comments']]
};
const nameByPage = { employees: 'full_name', departments: 'dept_name', positions: 'title', attendance: 'full_name', leaves: 'full_name', reviews: 'employee_name' };

export default function RecordsTable({ page, rows, onEdit, onDelete, onAdd }) {
  const columns = columnsByPage[page];
  const nameKey = nameByPage[page];
  return <div className="panel table-panel"><div className="table-wrap"><table><thead><tr>{columns.map(([label, key]) => <th key={key}>{label}</th>)}<th className="actions-head">ACTIONS</th></tr></thead><tbody>
    {rows.map((row, i) => <tr key={`${page}-${row[resources[page].key] ?? 'row'}-${i}`}>{columns.map(([, key]) => <td key={key}>
      {key === 'person' ? <div className="person-cell"><span className={`person-avatar avatar-${i % 6}`}>{row[nameKey]?.split(' ').map(x => x[0]).slice(0, 2).join('')}</span><span><strong>{row[nameKey]}</strong><small>{row.emp_code} · {row.email}</small></span></div>
        : ['current_salary', 'min_salary', 'max_salary'].includes(key) ? money(row[key])
          : ['hire_date', 'work_date', 'start_date', 'end_date', 'review_date'].includes(key) ? shortDate(row[key])
            : ['status', 'approval_status'].includes(key) ? <Status value={row[key]} />
              : key === 'rating' ? <span className="rating"><Star size={14} fill="currentColor" />{Number(row[key]).toFixed(1)}</span>
                : row[key] || '—'}
    </td>)}<td key="actions"><div className="row-actions"><button type="button" title="Edit" onClick={() => onEdit(row)}><Pencil size={15} /></button><button type="button" title="Delete" onClick={() => onDelete(row)}><Trash2 size={15} /></button></div></td></tr>)}
  </tbody></table>{rows.length === 0 && <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><strong>{page === 'departments' ? 'No departments yet' : 'No records found'}</strong><span>{page === 'departments' ? 'Add your first department to start organizing employees.' : 'Try changing your search or add a new record.'}</span><button className="outline-btn" onClick={onAdd}>Add {page === 'departments' ? 'department' : 'record'}</button></div>}</div></div>;
}
