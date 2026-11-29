import pool from './db.js';

const departments = [
  ['Engineering','Bengaluru'],['Human Resources','Mumbai'],['Finance','Pune'],
  ['Sales','Delhi'],['Operations','Hyderabad'],['Marketing','Chennai']
];
const positions = [
  ['Software Engineer','L2',45000,100000],['Senior Engineer','L3',80000,160000],['HR Executive','L1',30000,70000],
  ['Accountant','L2',40000,90000],['Sales Associate','L1',30000,80000],['Operations Analyst','L2',40000,95000],
  ['Marketing Specialist','L2',40000,90000],['Department Manager','L4',100000,220000]
];
const first = ['Aarav','Diya','Vihaan','Ananya','Ishaan','Meera','Kabir','Saanvi','Arjun','Aadhya','Reyansh','Ira','Rohan','Myra','Dev','Kiara','Aditya','Sara','Kunal','Nisha'];
const last = ['Sharma','Patel','Reddy','Nair','Kapoor','Iyer','Singh','Gupta','Khan','Das','Joshi','Menon','Rao','Verma','Jain','Bose','Mehta','Pillai','Mishra','Kulkarni'];
const statuses=['Active','Active','Active','On Leave','Terminated'];
const pad=(n)=>String(n).padStart(2,'0');
const date=(day)=>`2026-${pad(1+Math.floor(day/28))}-${pad(1+(day%28))}`;

try {
  const cx=await pool.getConnection();
  try {
    await cx.beginTransaction();
    await cx.query('SET FOREIGN_KEY_CHECKS=0');
    for(const table of ['performance_reviews','leave_requests','attendance','employees','departments','positions']) await cx.query(`DELETE FROM ${table}`);
    await cx.query('ALTER TABLE departments AUTO_INCREMENT=1');
    await cx.query('ALTER TABLE positions AUTO_INCREMENT=1');
    await cx.query('ALTER TABLE employees AUTO_INCREMENT=1');
    await cx.query('ALTER TABLE attendance AUTO_INCREMENT=1');
    await cx.query('ALTER TABLE leave_requests AUTO_INCREMENT=1');
    await cx.query('ALTER TABLE performance_reviews AUTO_INCREMENT=1');
    for(const row of departments) await cx.query('INSERT INTO departments(dept_name,location) VALUES (?,?)',row);
    for(const row of positions) await cx.query('INSERT INTO positions(title,job_level,min_salary,max_salary) VALUES (?,?,?,?)',row);
    for(let i=0;i<60;i++){
      const fn=first[i%first.length], ln=last[Math.floor(i/first.length)];
      const fullName=`${fn} ${ln}`;
      const dept=(i%6)+1;
      const pos=dept===1?(i%2?2:1):dept===2?3:dept===3?4:dept===4?5:dept===5?6:7;
      const salary=dept===1?(i%2?98000:68000):dept===2?52000:dept===3?64000:dept===4?58000:dept===5?62000:61000;
      const manager=i<6||i%10===0?null:Math.floor(i/10)*10+1;
      const hire=`20${String(21+Math.floor(i/20)).padStart(2,'0')}-${pad((i%12)+1)}-${pad((i%27)+1)}`;
      const [result]=await cx.query('INSERT INTO employees(emp_code,full_name,email,phone,hire_date,current_salary,status,dept_id,position_id,manager_id) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [`EMP${String(i+1).padStart(3,'0')}`,fullName,`employee${i+1}@example.com`,`+91-98${String(10000000+i).slice(-8)}`,hire,salary,statuses[i%statuses.length],dept,pos,manager]);
      if(i%2===0) await cx.query('INSERT INTO attendance(emp_id,work_date,check_in,check_out,status) VALUES (?,?,?,?,?)',[result.insertId,date(i),'09:00:00','17:30:00',i%10===0?'WFH':'Present']);
      if(i%3===0) await cx.query('INSERT INTO leave_requests(emp_id,leave_type,start_date,end_date,reason,approval_status) VALUES (?,?,?,?,?,?)',[result.insertId,i%2?'Casual':'Annual',date(i),date(i+2),'Personal leave',['Pending','Approved','Rejected'][i%3]]);
      if(i%2===0 && i>0) await cx.query('INSERT INTO performance_reviews(emp_id,reviewer_id,review_date,rating,comments) VALUES (?,?,?,?,?)',[result.insertId,i%10===0?Math.max(1,i-9):Math.floor(i/10)*10+1,date(i+20),Number((3.2+(i%18)/10).toFixed(1)),'Quarterly performance review']);
    }
    for(let i=1;i<=6;i++) await cx.query('UPDATE departments SET hod_emp_id=? WHERE dept_id=?',[54+i,i]);
    await cx.query('SET FOREIGN_KEY_CHECKS=1');
    await cx.commit();
    console.log('Seed complete: 6 departments, 8 positions, 60 employees, and related attendance, leave, and review records.');
  } catch(e) { await cx.rollback(); throw e; }
  finally { cx.release(); }
} catch(e) { console.error('Seed failed:',e.message); process.exitCode=1; }
finally { await pool.end(); }
