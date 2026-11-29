import { useMemo, useState } from 'react';
import { CircleAlert, X } from 'lucide-react';

export default function RecordModal({ page, cfg, row, lookups, onClose, onSave, busy }) {
  const initial = useMemo(() => Object.fromEntries(cfg.fields.map(([key]) => [key, row?.[key] ?? (key === 'status' ? 'Active' : key === 'approval_status' ? 'Pending' : key === 'rating' ? 4.0 : '')])), [cfg, row]);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const change = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (page === 'employees' && Number(form.current_salary) <= 0) return setError('Salary must be greater than zero.');
    if (page === 'positions' && Number(form.max_salary) < Number(form.min_salary)) return setError('Maximum salary must be at least minimum salary.');
    if (page === 'reviews' && (Number(form.rating) < 1 || Number(form.rating) > 5)) return setError('Rating must be between 1 and 5.');
    if (page === 'leaves' && form.end_date < form.start_date) return setError('End date must be on or after start date.');
    onSave(Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value === '' ? null : value])));
  };

  const lookupOptions = (type) => type === 'lookupDept' ? lookups.departments : type === 'lookupPos' ? lookups.positions : lookups.employees;
  const lookupKey = (type) => type === 'lookupDept' ? 'dept_id' : type === 'lookupPos' ? 'position_id' : 'emp_id';
  const lookupLabel = (type) => type === 'lookupDept' ? 'dept_name' : type === 'lookupPos' ? 'title' : 'full_name';

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form className="modal" onSubmit={submit}>
      <div className="modal-heading"><div><span className="eyebrow">{row ? 'UPDATE RECORD' : 'NEW RECORD'}</span><h2>{row ? 'Edit' : 'Add'} {cfg.title.slice(0, -1)}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button></div>
      <div className="form-grid">{cfg.fields.map(([key, label, type, required, options], index) => <label key={`${page}-${key}-${index}`} className={type === 'textarea' ? 'span-2' : ''}>
        {label}{required && <em> *</em>}
        {type.startsWith('lookup') ? <select id={`${page}-${key}`} name={key} required={required} value={form[key] ?? ''} onChange={(event) => change(key, event.target.value)}><option value="">Select {label.toLowerCase()}</option>{lookupOptions(type).map((option, optionIndex) => <option key={`${type}-${option[lookupKey(type)] ?? 'item'}-${optionIndex}`} value={option[lookupKey(type)]}>{option[lookupLabel(type)]}</option>)}</select>
          : type === 'select' ? <select id={`${page}-${key}`} name={key} required={required} value={form[key] ?? ''} onChange={(event) => change(key, event.target.value)}>{options.map((option, optionIndex) => <option key={`${option}-${optionIndex}`}>{option}</option>)}</select>
            : type === 'textarea' ? <textarea id={`${page}-${key}`} name={key} rows="3" value={form[key] ?? ''} onChange={(event) => change(key, event.target.value)} />
              : <input id={`${page}-${key}`} name={key} type={type} min={type === 'number' ? (key === 'rating' ? 1 : 0) : undefined} max={key === 'rating' ? 5 : undefined} step={key === 'rating' ? .1 : type === 'number' ? .01 : undefined} required={required} value={form[key] ?? ''} onChange={(event) => change(key, event.target.value)} />}
      </label>)}</div>
      {error && <div className="inline-error"><CircleAlert size={15} />{error}</div>}
      <div className="modal-footer"><span><span className="required-star">*</span> Required fields</span><div><button type="button" className="outline-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? 'Saving…' : row ? 'Save changes' : 'Create record'}</button></div></div>
    </form>
  </div>;
}
