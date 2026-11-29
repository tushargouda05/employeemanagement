export default function Status({ value }) {
  return <span className={`status-badge ${(value || '').toLowerCase().replaceAll(' ', '-')}`}><i />{value || '—'}</span>;
}
