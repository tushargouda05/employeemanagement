import { useState } from 'react';
import { Building2, Download, Plus, Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { resources } from '../config/resources.js';
import RecordsTable from './RecordsTable.jsx';
import RecordModal from './RecordModal.jsx';

export default function RecordPage({ page, rows, lookups, onCreate, onDelete, filters, onFiltersChange, recordsLoading, recordsError, onRefresh }) {
  const cfg = resources[page];
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const exportCsv = () => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(','), ...rows.map((row) => headers.map((key) => `"${String(row[key] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = `${page}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const save = async (form) => {
    setBusy(true);
    try {
      const saved = await onCreate(form, modal?.row);
      if (saved) setModal(null);
    } finally { setBusy(false); }
  };

  return <section>
    <div className="page-heading"><div><div className="eyebrow">PEOPLE OPERATIONS <span>·</span> RECORDS</div><h1>{cfg.title}</h1><p>Manage your {cfg.title.toLowerCase()} and keep your team data up to date.</p></div><button className="primary-btn" onClick={() => setModal({})}><Plus size={17} /> Add {cfg.title.slice(0, -1)}</button></div>
    <div className="toolbar">{page === 'employees' && <div className="searchbox"><Search size={17} /><input id="employees-search" name="employee_search" placeholder="Search by name, ID or email…" value={filters.query} onChange={(event) => onFiltersChange({ query: event.target.value })} />{filters.query && <button type="button" onClick={() => onFiltersChange({ query: '' })}><X size={14} /></button>}</div>}
      <div className="filters">{page === 'employees' && <><label className="select-filter"><SlidersHorizontal size={15} /><select id="employees-status-filter" name="status_filter" value={filters.status} onChange={(event) => onFiltersChange({ status: event.target.value })}><option value="">All statuses</option><option>Active</option><option>On Leave</option><option>Terminated</option></select></label><label className="select-filter"><Building2 size={15} /><select id="employees-department-filter" name="department_filter" value={filters.dept} onChange={(event) => onFiltersChange({ dept: event.target.value })}><option value="">All departments</option>{lookups.departments.map((item, index) => <option key={`department-${item.dept_id ?? 'item'}-${index}`} value={item.dept_id}>{item.dept_name}</option>)}</select></label></>}<button type="button" className="outline-btn" onClick={exportCsv}><Download size={16} /> Export</button></div>
    </div>
    {recordsError ? <div className="panel report-message"><strong>Could not load {cfg.title.toLowerCase()}</strong><span>{recordsError}. Check the API, MySQL connection, and database schema.</span><button className="primary-btn" onClick={onRefresh}>Try again</button></div>
      : recordsLoading ? <div className="panel empty-state">Loading {cfg.title.toLowerCase()}…</div>
        : <><RecordsTable page={page} rows={rows} onEdit={(row) => setModal({ row })} onDelete={onDelete} onAdd={() => setModal({})} /><div className="table-footer"><span>Showing <b>{rows.length}</b> {cfg.title.toLowerCase()}</span><span className="foot-note"><ShieldCheck size={14} /> Data is saved securely</span></div></>}
    {modal && <RecordModal page={page} cfg={cfg} row={modal.row} lookups={lookups} onClose={() => setModal(null)} onSave={save} busy={busy} />}
  </section>;
}

