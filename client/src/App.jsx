
import React from 'react';
import { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, ChevronDown, CircleAlert, CircleHelp, Clock3, FileText, LayoutDashboard, LogOut, Menu, Settings, Sparkles, Star, Users, X, Check } from 'lucide-react';
import { resources, navigation } from './config/resources.js';
import DashboardPage from './pages/DashboardPage.jsx';
import EmployeesPage from './pages/EmployeesPage.jsx';
import DepartmentsPage from './pages/DepartmentsPage.jsx';
import PositionsPage from './pages/PositionsPage.jsx';
import AttendancePage from './pages/AttendancePage.jsx';
import LeavesPage from './pages/LeavesPage.jsx';
import PerformancePage from './pages/PerformancePage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AlertDialog from './components/AlertDialog.jsx';

const API = import.meta.env.VITE_API_URL || '/api';
const pageComponents = {
  dashboard: DashboardPage,
  employees: EmployeesPage,
  departments: DepartmentsPage,
  positions: PositionsPage,
  attendance: AttendancePage,
  leaves: LeavesPage,
  reviews: PerformancePage,
  reports: ReportsPage,
  settings: SettingsPage
};
const navIcons = { dashboard: LayoutDashboard, employees: Users, departments: Building2, positions: BriefcaseBusiness, attendance: Clock3, leaves: CalendarDays, reviews: Star, reports: FileText };
const emptyLookups = { departments: [], positions: [], employees: [] };

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [data, setData] = useState([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [dash, setDash] = useState(null);
  const [report, setReport] = useState(null);
  const [reportError, setReportError] = useState('');
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');
  const [lookups, setLookups] = useState(emptyLookups);
  const [filters, setFilters] = useState({ query: '', status: '', dept: '' });
  const [toast, setToast] = useState(null);
  const [alertMessage, setAlertMessage] = useState('');
  const [sidebar, setSidebar] = useState(false);

  const notify = (message, type = 'success') => {
    if (type === 'error') {
      setAlertMessage(message);
      return;
    }
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3600);
  };

  async function request(url, options = {}) {
    const response = await fetch(`${API}${url}`, { headers: { 'Content-Type': 'application/json' }, ...options });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Request failed');
    return body;
  }

  async function refreshRecords() {
    if (!resources[page]) return;
    const query = page === 'employees'
      ? `?q=${encodeURIComponent(filters.query)}&status=${encodeURIComponent(filters.status)}&dept_id=${encodeURIComponent(filters.dept)}`
      : '';
    const rows = await request(`/${page}${query}`);
    setData(rows);
    return rows;
  }

  async function loadPage(signal) {
    try {
      if (resources[page]) request('/lookups', { signal }).then(setLookups).catch((error) => { if (error.name !== 'AbortError') notify(error.message, 'error'); });
      if (page === 'dashboard') setDash(await request('/dashboard', { signal }));
      else if (page === 'reports') {
        setReportError('');
        setReport(await request('/reports', { signal }));
      } else if (page === 'settings') {
        setHealthError('');
        setHealth(await request('/health', { signal }));
      } else if (resources[page]) {
        const query = page === 'employees'
          ? `?q=${encodeURIComponent(filters.query)}&status=${encodeURIComponent(filters.status)}&dept_id=${encodeURIComponent(filters.dept)}`
          : '';
        setData(await request(`/${page}${query}`, { signal }));
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
      if (page === 'reports') { setReport(null); setReportError(error.message); }
      if (page === 'settings') { setHealth(null); setHealthError(error.message); }
      if (resources[page]) { setData([]); setRecordsError(error.message); }
      notify(error.message, 'error');
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    setData([]);
    setRecordsError('');
    setRecordsLoading(Boolean(resources[page]));
    loadPage(controller.signal).finally(() => {
      if (!controller.signal.aborted) setRecordsLoading(false);
    });
    return () => controller.abort();
  }, [page, filters.query, filters.status, filters.dept]);

  const changeFilters = (update) => setFilters((current) => ({ ...current, ...update }));
  const selected = navigation.find(([, id]) => id === page) || ['Settings', 'settings'];
  const ActivePage = pageComponents[page];

  async function saveRecord(form, row) {
    const cfg = resources[page];
    try {
      await request(`/${page}${row ? `/${row[cfg.key]}` : ''}`, {
        method: row ? 'PUT' : 'POST',
        body: JSON.stringify(form)
      });
      notify(row ? 'Changes saved' : 'Record added');
      await refreshRecords();
      setRecordsError('');
      return true;
    } catch (error) {
      notify(error.message, 'error');
      return false;
    }
  }

  async function deleteRecord(row) {
    const cfg = resources[page];
    if (!window.confirm(`Delete this ${cfg.title.toLowerCase().replace(/s$/, '')} record?`)) return;
    try {
      await request(`/${page}/${row[cfg.key]}`, { method: 'DELETE' });
      notify('Record deleted');
      await refreshRecords();
      setRecordsError('');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function refreshPage() {
    try {
      if (resources[page]) { setRecordsError(''); setRecordsLoading(true); await refreshRecords(); setRecordsLoading(false); return; }
      if (page === 'reports') { setReportError(''); setReport(await request('/reports')); }
      if (page === 'settings') { setHealthError(''); setHealth(await request('/health')); }
    } catch (error) {
      if (resources[page]) { setData([]); setRecordsError(error.message); setRecordsLoading(false); }
      if (page === 'reports') { setReport(null); setReportError(error.message); }
      if (page === 'settings') { setHealth(null); setHealthError(error.message); }
    }
  }

  return <div className="app-shell">
    <aside className={`sidebar ${sidebar ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19} /></div><div><strong>PeopleDesk</strong><small>PEOPLE OPERATIONS</small></div><button className="icon-btn close-nav" onClick={() => setSidebar(false)}><X size={17} /></button></div>
      <div className="workspace"><span className="workspace-avatar">A</span><div><strong>Acme Corporation</strong><small>Workspace</small></div><ChevronDown size={15} /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{navigation.map(([label, id]) => { const Icon = navIcons[id]; return <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => { setPage(id); setSidebar(false); }}><Icon size={18} /><span>{label}</span>{id === 'leaves' && dash?.totals?.pending_leaves > 0 && <b className="nav-count">{dash.totals.pending_leaves}</b>}</button>; })}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><strong>Need a hand?</strong><p>Find answers in our help center.</p><button onClick={() => notify('Help center is coming soon.', 'info')}>Visit help center <ArrowUpRight size={13} /></button></div><button className={`nav-item ${page === 'settings' ? 'active' : ''}`} onClick={() => { setPage('settings'); setSidebar(false); }}><Settings size={18} /><span>Settings</span></button><div className="profile"><div className="profile-avatar">AS</div><div><strong>Admin Staff</strong><small>Administrator</small></div><LogOut size={16} /></div></div>
    </aside>
    {sidebar && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setSidebar(false)} />}
    <main className="main"><header className="topbar"><button className="icon-btn menu-btn" onClick={() => setSidebar(true)}><Menu size={19} /></button><div className="crumb">Workspace <span>/</span> <b>{selected[0]}</b></div><div className="top-actions"><span className="today">Sunday, November 29, 2026</span><button className="icon-btn" title="Notifications" onClick={() => notify('You’re all caught up.', 'info')}><Activity size={18} /><i /></button><div className="top-avatar">AS</div></div></header>
      <div className="content">{ActivePage && <ActivePage dash={dash} report={report} reportError={reportError} recordsLoading={recordsLoading} recordsError={recordsError} health={health} healthError={healthError} onRefresh={refreshPage} setPage={setPage} rows={data} lookups={lookups} filters={filters} onFiltersChange={changeFilters} onCreate={saveRecord} onDelete={deleteRecord} onError={(message) => notify(message, 'error')} />}</div>
    </main>
    {toast && <div className={`toast ${toast.type}`}><span>{toast.type === 'success' ? <Check size={17} /> : <CircleAlert size={17} />}</span>{toast.message}<button onClick={() => setToast(null)}><X size={15} /></button></div>}
    <AlertDialog message={alertMessage} onClose={() => setAlertMessage('')} />
  </div>;
}
