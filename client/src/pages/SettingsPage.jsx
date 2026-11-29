import { useState } from 'react';
import { Database, RefreshCw, Server, Users } from 'lucide-react';

const countItems = [
  ['employees', 'Employees'], ['departments', 'Departments'], ['positions', 'Positions'],
  ['attendance', 'Attendance records'], ['leaves', 'Leave requests'], ['reviews', 'Performance reviews']
];

export default function SettingsPage({ health, healthError, onRefresh }) {
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => { setRefreshing(true); await onRefresh(); setRefreshing(false); };
  return <section>
    <div className="page-heading"><div><div className="eyebrow">PEOPLE OPERATIONS <span>·</span> CONFIGURATION</div><h1>Settings</h1><p>Check the API connection and the data available to the app.</p></div><button className="outline-btn" onClick={refresh} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'spin' : ''} /> Refresh status</button></div>
    <div className="settings-grid">
      <div className="panel settings-panel"><div className="panel-heading"><div>
        <span className="eyebrow">CONNECTION</span><h2>Application services</h2></div><Server size={18} /></div>
        <div className="setting-row"><span className="setting-icon"><Server size={17} />
        </span><div><strong>Express API</strong><small>http://localhost:4000/api</small>
          </div><span className={`connection-pill ${health ? 'connected' : 'disconnected'}`}><i />
            {health ? 'Connected' : 'Not connected'}</span></div>
        <div className="setting-row"><span className="setting-icon"><Database size={17} />
        </span><div><strong>MySQL database</strong><small>Database: miniproj</small>
          </div>
          <span className={`connection-pill ${health?.database === 'connected' ? 'connected' : 'disconnected'}`}><i />{health?.database === 'connected' ? 'Connected' : 'Unavailable'}</span></div>
        {healthError && <div className="inline-error settings-error">{healthError}. Check that MySQL is running, the root `.env` has the correct credentials, and the API server is running.</div>}
      </div>
      <div className="panel settings-panel"><div className="panel-heading">
        <div><span className="eyebrow">DATABASE CONTENTS</span><h2>Records available</h2>
        </div><Users size={18} /></div>
        {health ? <><div className="record-count-grid">{countItems.map(([key, label]) => <div className="record-count" key={key}><strong>{Number(health.counts?.[key] || 0).toLocaleString()}</strong><span>{label}</span></div>)}</div>
          {health.sampleDataLoaded ? <div className="settings-note success-note">Sample dataset detected. Reports should have data to display.</div> : <div className="settings-note"><strong>No sample dataset detected.</strong><span>To populate this project for a demo, run <code>npm run seed</code> from the project root. The seed script clears and replaces the current project records.</span></div>}
        </> : <div className="empty-state">Connect the API to view database record counts.</div>}
      </div>
      <div className="panel settings-panel setup-panel"><div className="panel-heading"><div><span className="eyebrow">LOCAL SETUP</span><h2>Configuration files</h2></div></div><div className="setting-row"><div><strong>Environment file</strong><small>Project root `.env` · DB_HOST, DB_USER, DB_PASSWORD, DB_NAME</small></div><span className="setting-tag">Local</span></div><div className="setting-row"><div><strong>Database schema</strong><small>Run `database/schema.sql` in MySQL Workbench before starting the app.</small></div><span className="setting-tag">MySQL</span></div><div className="setting-row"><div><strong>Development servers</strong><small>From the project root, run `npm run dev` to start both client and API.</small></div><span className="setting-tag">Node.js</span></div></div>
    </div>
  </section>;
}
