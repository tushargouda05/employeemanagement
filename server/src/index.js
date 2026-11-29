import express from 'express';
import cors from 'cors';
import pool from './db.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

const resources = {
  employees: { table: 'employees', key: 'emp_id', fields: ['emp_code','full_name','email','phone','hire_date','current_salary','status','dept_id','position_id','manager_id'] },
  departments: { table: 'departments', key: 'dept_id', fields: ['dept_name','location','hod_emp_id'] },
  positions: { table: 'positions', key: 'position_id', fields: ['title','job_level','min_salary','max_salary'] },
  attendance: { table: 'attendance', key: 'attendance_id', fields: ['emp_id','work_date','check_in','check_out','status'] },
  leaves: { table: 'leave_requests', key: 'leave_id', fields: ['emp_id','leave_type','start_date','end_date','reason','approval_status'] },
  reviews: { table: 'performance_reviews', key: 'review_id', fields: ['emp_id','reviewer_id','review_date','rating','comments'] }
};

const dateClause = (value) => value ? String(value).slice(0, 10) : value;
function validateResource(name, body) {
  const required = {
    employees: ['emp_code','full_name','email','hire_date','current_salary'],
    departments: ['dept_name'], positions: ['title','job_level','min_salary','max_salary'],
    attendance: ['emp_id','work_date','status'], leaves: ['emp_id','leave_type','start_date','end_date'],
    reviews: ['emp_id','reviewer_id','review_date','rating']
  }[name];
  const missing = required.filter((f) => body[f] === undefined || body[f] === null || body[f] === '');
  if (missing.length) return `${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} required`;
  if (name === 'employees' && Number(body.current_salary) <= 0) return 'Salary must be greater than zero';
  if (name === 'positions' && (Number(body.min_salary) <= 0 || Number(body.max_salary) < Number(body.min_salary))) return 'Salary range is invalid';
  if (name === 'reviews' && (Number(body.rating) < 1 || Number(body.rating) > 5)) return 'Rating must be between 1 and 5';
  if (name === 'leaves' && body.end_date < body.start_date) return 'End date must be on or after start date';
  return null;
}

app.get('/api/health', async (_req, res) => {
  try {
    const [[counts]] = await pool.query(`SELECT
      (SELECT COUNT(*) FROM employees) employees,
      (SELECT COUNT(*) FROM departments) departments,
      (SELECT COUNT(*) FROM positions) positions,
      (SELECT COUNT(*) FROM attendance) attendance,
      (SELECT COUNT(*) FROM leave_requests) leaves,
      (SELECT COUNT(*) FROM performance_reviews) reviews`);
    res.json({ status: 'ok', database: 'connected', counts, sampleDataLoaded: Number(counts.employees) >= 50 });
  }
  catch { res.status(503).json({ error: 'Cannot connect to MySQL. Check the server and .env settings.' }); }
});

app.get('/api/lookups', async (_req, res, next) => {
  try {
    const [departments] = await pool.query('SELECT dept_id, dept_name FROM departments ORDER BY dept_name');
    const [positions] = await pool.query('SELECT position_id, title FROM positions ORDER BY title');
    const [employees] = await pool.query('SELECT emp_id, full_name FROM employees ORDER BY full_name');
    res.json({ departments, positions, employees });
  } catch (e) { next(e); }
});

app.get('/api/dashboard', async (_req, res, next) => {
  try {
    const [[totals]] = await pool.query(`SELECT (SELECT COUNT(*) FROM employees WHERE status='Active') active_employees,
      (SELECT COUNT(*) FROM departments) departments, (SELECT COUNT(*) FROM leave_requests WHERE approval_status='Pending') pending_leaves,
      (SELECT ROUND(AVG(rating),2) FROM performance_reviews) average_rating`);
    const [payroll] = await pool.query('SELECT * FROM vw_department_payroll ORDER BY total_payroll DESC');
    const [recent] = await pool.query(`SELECT e.emp_id,e.emp_code,e.full_name,e.status,e.hire_date,d.dept_name,p.title
      FROM employees e LEFT JOIN departments d ON d.dept_id=e.dept_id LEFT JOIN positions p ON p.position_id=e.position_id
      ORDER BY e.emp_id DESC LIMIT 6`);
    res.json({ totals, payroll, recent });
  } catch (e) { next(e); }
});

app.get('/api/reports', async (req, res, next) => {
  try {
    const [payroll] = await pool.query('SELECT * FROM vw_department_payroll ORDER BY total_payroll DESC');
    const [attendance] = await pool.query('SELECT * FROM vw_attendance_summary ORDER BY work_date DESC, full_name LIMIT 250');
    const [reviews] = await pool.query(`SELECT e.emp_code,e.full_name,d.dept_name,ROUND(AVG(r.rating),2) avg_rating,COUNT(*) review_count
      FROM employees e JOIN performance_reviews r ON r.emp_id=e.emp_id LEFT JOIN departments d ON d.dept_id=e.dept_id
      GROUP BY e.emp_id,e.emp_code,e.full_name,d.dept_name HAVING AVG(r.rating)>=? ORDER BY avg_rating DESC`, [Number(req.query.minRating) || 0]);
    const leaveFilters = [];
    const leaveValues = [];
    if (req.query.status) {
      leaveFilters.push('l.approval_status = ?');
      leaveValues.push(req.query.status);
    }
    if (req.query.from) {
      leaveFilters.push('l.start_date >= ?');
      leaveValues.push(req.query.from);
    }
    const leaveWhere = leaveFilters.length ? `WHERE ${leaveFilters.join(' AND ')}` : '';
    const [leaves] = await pool.query(`SELECT l.leave_id,e.emp_code,e.full_name,d.dept_name,l.leave_type,l.start_date,l.end_date,l.approval_status
      FROM leave_requests l JOIN employees e ON e.emp_id=l.emp_id LEFT JOIN departments d ON d.dept_id=e.dept_id
      ${leaveWhere} ORDER BY l.start_date DESC`, leaveValues);
    res.json({ payroll, attendance, reviews, leaves });
  } catch (e) { next(e); }
});

app.get('/api/:resource', async (req, res, next) => {
  const cfg = resources[req.params.resource];
  if (!cfg) return res.status(404).json({ error: 'Unknown resource' });
  try {
    const { q = '', status = '', dept_id = '', from = '', to = '' } = req.query;
    const filters = []; const values = [];
    if (req.params.resource === 'employees') {
      if (q) { filters.push('(e.full_name LIKE ? OR e.emp_code LIKE ? OR e.email LIKE ?)'); values.push(`%${q}%`,`%${q}%`,`%${q}%`); }
      if (status) { filters.push('e.status=?'); values.push(status); }
      if (dept_id) { filters.push('e.dept_id=?'); values.push(dept_id); }
      if (from) { filters.push('e.hire_date>=?'); values.push(from); }
      if (to) { filters.push('e.hire_date<=?'); values.push(to); }
      const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
      const [rows] = await pool.query(`SELECT e.*,d.dept_name,p.title position_title,m.full_name manager_name FROM employees e LEFT JOIN departments d ON d.dept_id=e.dept_id LEFT JOIN positions p ON p.position_id=e.position_id LEFT JOIN employees m ON m.emp_id=e.manager_id ${where} ORDER BY e.emp_id DESC`, values);
      return res.json(rows);
    }
    let sql = `SELECT * FROM ${cfg.table} ORDER BY ${cfg.key} DESC`;
    if (req.params.resource === 'departments') sql = `SELECT d.*,e.full_name hod_name FROM departments d LEFT JOIN employees e ON e.emp_id=d.hod_emp_id ORDER BY d.dept_name`;
    if (req.params.resource === 'attendance') sql = `SELECT a.*,e.emp_code,e.full_name FROM attendance a JOIN employees e ON e.emp_id=a.emp_id ORDER BY a.work_date DESC,a.attendance_id DESC`;
    if (req.params.resource === 'leaves') sql = `SELECT l.*,e.emp_code,e.full_name FROM leave_requests l JOIN employees e ON e.emp_id=l.emp_id ORDER BY l.start_date DESC,l.leave_id DESC`;
    if (req.params.resource === 'reviews') sql = `SELECT r.*,e.full_name employee_name,m.full_name reviewer_name FROM performance_reviews r JOIN employees e ON e.emp_id=r.emp_id JOIN employees m ON m.emp_id=r.reviewer_id ORDER BY r.review_date DESC`;
    const [rows] = await pool.query(sql); res.json(rows);
  } catch (e) { next(e); }
});

app.post('/api/:resource', async (req, res, next) => {
  const name=req.params.resource, cfg=resources[name]; if(!cfg) return res.status(404).json({error:'Unknown resource'});
  const error=validateResource(name,req.body); if(error) return res.status(400).json({error});
  try {
    const keys=cfg.fields.filter((k)=>req.body[k]!==undefined);
    const values=keys.map((k)=>req.body[k] === '' ? null : req.body[k]);
    const [result]=await pool.query(`INSERT INTO ${cfg.table} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,values);
    res.status(201).json({id:result.insertId,message:'Record created'});
  } catch(e){next(e);}
});

app.put('/api/:resource/:id', async (req,res,next)=>{
  const name=req.params.resource,cfg=resources[name];if(!cfg)return res.status(404).json({error:'Unknown resource'});
  const error=validateResource(name,req.body);if(error)return res.status(400).json({error});
  try{
    const keys=cfg.fields.filter((k)=>req.body[k]!==undefined);const values=keys.map((k)=>req.body[k]===''?null:req.body[k]);
    const [result]=await pool.query(`UPDATE ${cfg.table} SET ${keys.map((k)=>`${k}=?`).join(',')} WHERE ${cfg.key}=?`,[...values,req.params.id]);
    if(!result.affectedRows)return res.status(404).json({error:'Record not found'});res.json({message:'Record updated'});
  }catch(e){next(e);}
});

app.delete('/api/:resource/:id',async(req,res,next)=>{
  const cfg=resources[req.params.resource];if(!cfg)return res.status(404).json({error:'Unknown resource'});
  try{const [result]=await pool.query(`DELETE FROM ${cfg.table} WHERE ${cfg.key}=?`,[req.params.id]);if(!result.affectedRows)return res.status(404).json({error:'Record not found'});res.json({message:'Record deleted'});}catch(e){next(e);}
});

app.use((err,_req,res,_next)=>{
  console.error(err);
  const duplicate=err.code==='ER_DUP_ENTRY';
  const fk=err.code==='ER_ROW_IS_REFERENCED_2'||err.code==='ER_NO_REFERENCED_ROW_2';
  const check=err.code==='ER_CHECK_CONSTRAINT_VIOLATED';
  const invalid=err.code==='ER_DATA_TOO_LONG'||err.code==='ER_TRUNCATED_WRONG_VALUE'||err.code==='ER_WRONG_VALUE'||err.code==='ER_DATA_OUT_OF_RANGE';
  res.status(duplicate||fk?409:check||invalid?400:500).json({error:duplicate?'A record with that unique value already exists.':fk?'This operation conflicts with a related record. Check its relationships.':check?'The submitted values violate a database rule. Check status, salary, date, and rating limits.':invalid?'One or more values have an invalid format or are too long.':'The request could not be completed.'});
});

const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log(`API listening on http://localhost:${port}`));
