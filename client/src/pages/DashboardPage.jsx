import { Activity, ArrowDownRight, ArrowUpRight, Building2, CalendarDays, FileText, Plus, Sparkles, Star, Users, Wallet } from 'lucide-react';
import Status from '../components/Status.jsx';
import { money, shortDate } from '../lib/format.js';

function StatCard({ label, value, icon: Icon, tint, delta, badge }) {
  return <div className="stat-card"><div className="stat-top">
    <div className={`stat-icon ${tint}`}><Icon size={18} />
    </div>{badge && <span className="attention-pill">{badge}</span>}</div><div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div><div className="stat-delta">{delta}</div></div>;
}

function QuickAction({ icon: Icon, title, subtitle, onClick }) {
  return <button className="quick-action" onClick={onClick}>
    <span className="quick-icon"><Icon size={17} />
    </span><span>
      <strong>{title}</strong><small>{subtitle}</small>
    </span><ArrowUpRight size={15} className="quick-arrow" /></button>;
}

export default function DashboardPage({ dash, setPage }) {
  const totals = dash?.totals || {};
  return <>
    <div className="welcome-row">
      <div><div className="eyebrow">SUNDAY, NOVEMBER 29, 2026 <span>·</span> OVERVIEW</div>
        <h1>Good morning, Admin <span className="wave"></span></h1>
        <p>Here’s what’s happening with your people today.</p></div><button className="outline-btn" onClick={() => setPage('reports')}>
        <FileText size={16} /> View reports</button></div>
    <div className="stat-grid">
      <StatCard label="Active employees" value={totals.active_employees ?? '—'} icon={Users} tint="lavender" delta="Across all departments" />
      <StatCard label="Departments" value={totals.departments ?? '—'} icon={Building2} tint="mint" delta="Teams in your workspace" />
      <StatCard label="Pending leave requests" value={totals.pending_leaves ?? '—'} icon={CalendarDays} tint="peach" delta="Awaiting a decision" badge={totals.pending_leaves > 0 ? 'Needs attention' : null} />
      <StatCard label="Average review score" value={totals.average_rating ? `${Number(totals.average_rating).toFixed(1)}/5` : '—'} icon={Star} tint="blue" delta="From submitted reviews" /></div>
    <div className="dashboard-grid">
      <div className="panel payroll-panel">
        <div className="panel-heading"><div>
          <span className="eyebrow">BY DEPARTMENT</span>
          <h2>Payroll overview</h2></div>
          <button className="text-link" onClick={() => setPage('reports')}>Full report <ArrowUpRight size={14} />
          </button></div><div className="payroll-chart">
          {(dash?.payroll || []).map((department, index) => {
            const max = Math.max(...(dash?.payroll || []).map((item) =>
              Number(item.total_payroll) || 0), 1); return <div className="payroll-row" key={department.dept_id}>
                <div className="payroll-label"><span className={`dept-dot dot-${index % 6}`} />
                  <span>{department.dept_name}</span><small>{department.employee_count} people</small>
                  <b>{money(department.total_payroll)}</b></div>
                <div className="bar-track">
                  <div className={`bar-fill fill-${index % 6}`} style={{ width: `${Math.max(3, Number(department.total_payroll) / max * 100)}%` }} />
                </div></div>
          })}{!dash?.payroll?.length && <div className="empty-state">Connect the API and load sample data to see payroll insights.</div>}</div><div className="chart-legend"><span><i className="legend-dot" /> Monthly salary total</span><span><Wallet size={14} /> Active employees only</span></div></div>
      <div className="panel quick-panel">
        <div className="panel-heading">
          <div><span className="eyebrow">
            GET STARTED</span><h2>Quick actions</h2>
          </div><div className="quick-spark">
            <Sparkles size={16} /></div>
        </div>
        <p className="muted">Common tasks, right where you need them.</p>
        <QuickAction icon={Plus} title="Add a new employee" subtitle="Create an employee profile" onClick={() => setPage('employees')} />
        <QuickAction icon={CalendarDays} title="Review leave requests" subtitle={`${totals.pending_leaves || 0} awaiting your decision`} onClick={() => setPage('leaves')} />
        <QuickAction icon={Activity} title="Record attendance" subtitle="Update today’s attendance" onClick={() => setPage('attendance')} />
        <QuickAction icon={ArrowDownRight} title="Explore reports" subtitle="Insights across your team" onClick={() => setPage('reports')} /></div></div>
    <div className="panel recent-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">LATEST ADDITIONS</span>
          <h2>Recently added employees</h2></div><button className="text-link" onClick={() => setPage('employees')}>
          All employees <ArrowUpRight size={14} /></button></div><div className="table-wrap"><table>
            <thead>
              <tr>
                <th>
                  EMPLOYEE</th>
                <th>DEPARTMENT</th><th>POSITION</th>
                <th>HIRE DATE</th>
                <th>STATUS</th>
              </tr></thead><tbody>{(dash?.recent || []).map((employee, index) => <tr key={employee.emp_id}><td>
                <div className="person-cell">
                  <span className={`person-avatar avatar-${index % 6}`}>{employee.full_name?.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                  </span><span><strong>{employee.full_name}</strong><small>{employee.emp_code}
                  </small></span>
                </div></td><td>{employee.dept_name || '—'}</td><td>{employee.position_title || '—'}</td>
                <td>{shortDate(employee.hire_date)}</td>
                <td><Status value={employee.status} /></td>
              </tr>)}
            </tbody></table>{!dash?.recent?.length &&
              <div className="empty-state">No employees yet. Add the first profile from Employees.</div>}
      </div></div>
  </>;
}
