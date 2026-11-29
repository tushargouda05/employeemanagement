import { CircleAlert, X } from 'lucide-react';

export default function AlertDialog({ message, onClose }) {
  if (!message) return null;
  return <div className="alert-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="alert-dialog" role="alertdialog" aria-modal="true" aria-labelledby="alert-title" aria-describedby="alert-message">
      <button className="alert-close" type="button" aria-label="Close alert" onClick={onClose}><X size={17} /></button>
      <span className="alert-icon"><CircleAlert size={21} /></span>
      <h2 id="alert-title">Action could not be completed</h2>
      <p id="alert-message">{message}</p>
      <button className="primary-btn" type="button" autoFocus onClick={onClose}>OK</button>
    </section>
  </div>;
}
