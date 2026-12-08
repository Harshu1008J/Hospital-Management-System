import { useEffect, useState } from 'react'

const icons = {
  grid: '▦',
  calendar: '◫',
  patients: '♙',
  doctors: '✚',
  departments: '⌂',
  billing: '▤',
  reports: '▥',
  settings: '⚙',
  search: '⌕',
  bell: '♧',
  add: '+'
}

const seedPatients = [
  { id: 1, name: 'Robert Fox', age: 42, gender: 'Male', phone: '(555) 245-1098', department: 'Cardiology', status: 'Admitted' },
  { id: 2, name: 'Esther Howard', age: 36, gender: 'Female', phone: '(555) 341-8820', department: 'Neurology', status: 'Outpatient' },
  { id: 3, name: 'Dianne Russell', age: 29, gender: 'Female', phone: '(555) 882-4431', department: 'Dermatology', status: 'Outpatient' },
  { id: 4, name: 'Cody Fisher', age: 51, gender: 'Male', phone: '(555) 718-3009', department: 'Orthopedics', status: 'Admitted' },
  { id: 5, name: 'Leslie Alexander', age: 34, gender: 'Female', phone: '(555) 624-1672', department: 'Cardiology', status: 'Outpatient' }
]

const seedAppointments = [
  { id: 1, patient: 'Robert Fox', doctor: 'Dr. Sarah Wilson', department: 'Cardiology', date: '2026-12-08', time: '09:30 AM', status: 'Confirmed' },
  { id: 2, patient: 'Esther Howard', doctor: 'Dr. James Brown', department: 'Neurology', date: '2026-12-08', time: '10:15 AM', status: 'Pending' },
  { id: 3, patient: 'Dianne Russell', doctor: 'Dr. Emily Davis', department: 'Dermatology', date: '2026-12-08', time: '11:00 AM', status: 'Completed' },
  { id: 4, patient: 'Cody Fisher', doctor: 'Dr. Michael Lee', department: 'Orthopedics', date: '2026-12-08', time: '02:30 PM', status: 'Confirmed' }
]

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

function App() {
  const [section, setSection] = useState('Dashboard')
  const [patients, setPatients] = useLocalStorage('medicore-patients', seedPatients)
  const [appointments, setAppointments] = useLocalStorage('medicore-appointments', seedAppointments)
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)

  const nav = [
    ['Dashboard', 'grid'], ['Appointments', 'calendar'], ['Patients', 'patients'],
    ['Doctors', 'doctors'], ['Departments', 'departments'], ['Billing', 'billing'],
    ['Reports', 'reports'], ['Settings', 'settings']
  ]

  const appointmentsToday = appointments.filter((item) => item.date === '2026-12-08')

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">+</span><span>MediCore</span></div>
        <nav>
          {nav.map(([label, icon]) => (
            <button key={label} className={section === label ? 'nav-item active' : 'nav-item'} onClick={() => setSection(label)}>
              <span className="nav-icon">{icons[icon]}</span>{label}
            </button>
          ))}
        </nav>
        <div className="support-card">
          <strong>Need help?</strong>
          <span>Contact support</span>
          <button>Get support</button>
        </div>
        <div className="profile-mini">
          <div className="avatar">AM</div>
          <div><strong>Alex Morgan</strong><span>Administrator</span></div>
          <button aria-label="Profile menu">⋮</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search-box"><span>{icons.search}</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search anything..." /></div>
          <div className="top-actions"><button className="icon-button" aria-label="Notifications">{icons.bell}<i /></button><div className="top-avatar">AM</div></div>
        </header>

        <div className="content">
          {section === 'Dashboard' && (
            <Dashboard
              patients={patients}
              appointmentsToday={appointmentsToday}
              setModal={setModal}
              setSection={setSection}
            />
          )}
          {section === 'Appointments' && <Appointments appointments={appointments} setAppointments={setAppointments} setModal={setModal} query={query} />}
          {section === 'Patients' && <Patients patients={patients} setPatients={setPatients} setModal={setModal} query={query} />}
          {section === 'Doctors' && <Doctors />}
          {section === 'Departments' && <Departments />}
          {section === 'Billing' && <Billing />}
          {section === 'Reports' && <Reports />}
          {section === 'Settings' && <Settings />}
        </div>
      </main>

      {modal === 'patient' && <PatientModal onClose={() => setModal(null)} onSave={(patient) => { setPatients((items) => [...items, { ...patient, id: Date.now() }]); setModal(null) }} />}
      {modal === 'appointment' && <AppointmentModal onClose={() => setModal(null)} onSave={(appointment) => { setAppointments((items) => [...items, { ...appointment, id: Date.now() }]); setModal(null) }} />}
    </div>
  )
}

function PageHeading({ title, subtitle, action }) {
  return <div className="page-heading"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

function Dashboard({ patients, appointmentsToday, setModal, setSection }) {
  const statCards = [
    ['Total patients', '2,458', '+12.5%', 'patients'],
    ['Appointments', '186', '+8.2%', 'calendar'],
    ['Available doctors', '42', '+3.1%', 'doctors'],
    ['Revenue', '$48,620', '+15.4%', 'billing']
  ]

  return (
    <>
      <PageHeading title="Good morning, Alex" subtitle="Here's what's happening in your hospital today." action={<button className="primary-button" onClick={() => setModal('appointment')}><span>{icons.add}</span> New appointment</button>} />
      <div className="stats-grid">
        {statCards.map(([label, value, trend, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top"><span className={`stat-icon ${icon}`}>{icons[icon]}</span><span className="trend">{trend}</span></div>
            <strong>{value}</strong><p>{label}</p>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel appointments-panel">
          <div className="panel-heading"><div><h2>Today's appointments</h2><p>{appointmentsToday.length} appointments scheduled</p></div><button onClick={() => setSection('Appointments')}>View all</button></div>
          <div className="appointment-list">
            {appointmentsToday.map((item) => (
              <div className="appointment-row" key={item.id}>
                <div className="time">{item.time}</div>
                <div className="person-dot">{item.patient.split(' ').map((n) => n[0]).join('')}</div>
                <div className="appointment-person"><strong>{item.patient}</strong><span>{item.department}</span></div>
                <span className={`status ${item.status.toLowerLowerCase()}`}>{item.status}</span>
                <button className="more">⋯</button>
              </div>
            ))}
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>Patient overview</h2><p>Weekly admissions</p></div><select aria-label="Chart period"><option>This week</option><option>Last week</option></select></div>
          <div className="chart">
            {[58, 72, 48, 82, 68, 92, 76].map((height, i) => (
              <div className="bar-wrap" key={i}><div className="bar" style={{ height: `${height}%` }} /><span>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</span></div>
            ))}
          </div>
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>Recent patients</h2><p>Recently registered patients</p></div><button onClick={() => setSection('Patients')}>View all</button></div>
        <Table columns={['Patient', 'Age', 'Gender', 'Department', 'Status']} rows={patients.slice(0, 5).map((p) => [<PatientName key={p.id} patient={p} />, p.age, p.gender, p.department, <span className={`status ${p.status.toLowerCase()}`} key={p.id}>{p.status}</span>])} />
      </section>
    </>
  )
}

function Table({ columns, rows }) {
  return <div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>
}

function PatientName({ patient }) {
  return <div className="patient-name"><div className="person-dot">{patient.name.split(' ').map((n) => n[0]).join('')}</div><strong>{patient.name}</strong></div>
}

function Appointments({ appointments, setAppointments, setModal, query }) {
  const filtered = appointments.filter((a) => `${a.patient} ${a.doctor} ${a.department}`.toLowerCase().includes(query.toLowerCase()))
  const updateStatus = (id, status) => setAppointments((items) => items.map((item) => item.id === id ? { ...item, status } : item))
  return <>
    <PageHeading title="Appointments" subtitle="Schedule and manage patient visits." action={<button className="primary-button" onClick={() => setModal('appointment')}><span>{icons.add}</span> New appointment</button>} />
    <section className="panel">
      <Table columns={['Patient', 'Doctor', 'Department', 'Date', 'Time', 'Status', '']} rows={filtered.map((a) => [
        a.patient, a.doctor, a.department, a.date, a.time,
        <select className={`status-select ${a.status.toLowerCase()}`} value={a.status} onChange={(e) => updateStatus(a.id, e.target.value)} key={a.id}>{['Pending','Confirmed','Completed','Cancelled'].map((status) => <option key={status}>{status}</option>)}</select>,
        <button className="more" key={a.id} onClick={() => setAppointments((items) => items.filter((item) => item.id !== a.id))}>×</button>
      ])} />
    </section>
  </>
}

function Patients({ patients, setPatients, setModal, query }) {
  const filtered = patients.filter((p) => `${p.name} ${p.department} ${p.phone}`.toLowerCase().includes(query.toLowerCase()))
  return <>
    <PageHeading title="Patients" subtitle="Manage patient records and registrations." action={<button className="primary-button" onClick={() => setModal('patient')}><span>{icons.add}</span> Add patient</button>} />
    <section className="panel">
      <Table columns={['Patient', 'Age', 'Gender', 'Phone', 'Department', 'Status', '']} rows={filtered.map((p) => [
        <PatientName key={p.id} patient={p} />, p.age, p.gender, p.phone, p.department,
        <span className={`status ${p.status.toLowerCase()}`} key={p.id}>{p.status}</span>,
        <button className="more" key={p.id} onClick={() => setPatients((items) => items.filter((item) => item.id !== p.id))}>×</button>
      ])} />
    </section>
  </>
}

function Doctors() {
  const doctors = [
    ['Sarah Wilson', 'Cardiology', '4.9', 'Available'],
    ['James Brown', 'Neurology', '4.8', 'Available'],
    ['Emily Davis', 'Dermatology', '4.7', 'On leave'],
    ['Michael Lee', 'Orthopedics', '4.9', 'Available']
  ]
  return <><PageHeading title="Doctors" subtitle="View hospital specialists and availability." /><div className="doctor-grid">{doctors.map(([name, dept, rating, status]) => <div className="doctor-card" key={name}><div className="doctor-avatar">{name.split(' ').map((n) => n[0]).join('')}</div><strong>Dr. {name}</strong><span>{dept}</span><div><b>★ {rating}</b><em className={status === 'Available' ? 'status confirmed' : 'status pending'}>{status}</em></div></div>)}</div></>
}

function Departments() {
  const departments = [['Cardiology','24 doctors','186 patients'],['Neurology','18 doctors','142 patients'],['Orthopedics','21 doctors','168 patients'],['Dermatology','12 doctors','96 patients'],['Pediatrics','16 doctors','214 patients'],['Emergency','32 doctors','388 patients']]
  return <><PageHeading title="Departments" subtitle="Hospital departments and capacity." /><div className="department-grid">{departments.map(([name, doctors, patients]) => <div className="department-card" key={name}><div className="department-icon">{icons.departments}</div><strong>{name}</strong><span>{doctors}</span><p>{patients}</p></div>)}</div></>
}

function Billing() {
  return <><PageHeading title="Billing" subtitle="Overview of invoices and payments." /><div className="stats-grid"><div className="stat-card"><div className="stat-top"><span className="stat-icon billing">$</span><span className="trend">+15.4%</span></div><strong>$48,620</strong><p>Total revenue</p></div><div className="stat-card"><div className="stat-top"><span className="stat-icon billing">✓</span><span className="trend">+9.1%</span></div><strong>$39,840</strong><p>Paid invoices</p></div><div className="stat-card"><div className="stat-top"><span className="stat-icon billing">!</span><span className="trend">-2.3%</span></div><strong>$8,780</strong><p>Outstanding</p></div></div><section className="panel"><Table columns={['Invoice','Patient','Amount','Status']} rows={[['INV-1048','Robert Fox','$2,450','Paid'],['INV-1049','Esther Howard','$680','Pending'],['INV-1050','Cody Fisher','$1,920','Paid']].map((r) => r.map((c, i) => i === 3 ? <span className={`status ${c.toLowerCase()}`} key={c}>{c}</span> : c))} /></section></>
}

function Reports() {
  return <><PageHeading title="Reports" subtitle="Monitor hospital performance and trends." /><div className="dashboard-grid"><section className="panel activity-panel"><div className="panel-heading"><div><h2>Monthly admissions</h2><p>Patient volume</p></div></div><div className="chart">{[45,62,54,78,68,88,72,94,84,97,89,108].map((height, i) => <div className="bar-wrap" key={i}><div className="bar" style={{ height: `${Math.min(height,100)/1.2}%` }} /></div>)}</div></section><section className="panel"><div className="panel-heading"><div><h2>Department load</h2></div></div>{['Emergency','Cardiology','Pediatrics','Neurology'].map((name,i) => <div className="progress-row" key={name}><span>{name}</span><div><i style={{width:[82,68,61,47][i]+'%'}} /></div><b>{[82,68,61,47][i]}%</b></div>)}</section></div></>
}

function Settings() {
  return <><PageHeading title="Settings" subtitle="Manage your hospital workspace." /><section className="panel settings-panel"><h2>Hospital profile</h2><div className="form-grid"><label>Hospital name<input defaultValue="MediCore General Hospital" /></label><label>Email<input defaultValue="admin@medicore.health" /></label><label>Phone<input defaultValue="+1 (555) 014-2048" /></label><label>Timezone<select defaultValue="Eastern Time"><option>Eastern Time</option><option>Central Time</option><option>Pacific Time</option></select></label></div><button className="primary-button">Save changes</button></section></>
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(e) => e.stopPropagation()}><div className="modal-heading"><h2>{title}</h2><button onClick={onClose}>×</button></div>{children}</div></div>
}

function PatientModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: '', age: '', gender: 'Male', phone: '', department: 'Cardiology', status: 'Outpatient' })
  const submit = (e) => { e.preventDefault(); onSave({ ...form, age: Number(form.age) }) }
  return <Modal title="Add new patient" onClose={onClose}><form className="form-grid" onSubmit={submit}><label>Full name<input required value={form.name} onChange={(e) => setForm({...form, name:e.target.value})} /></label><label>Age<input required type="number" value={form.age} onChange={(e) => setForm({...form, age:e.target.value})} /></label><label>Gender<select value={form.gender} onChange={(e) => setForm({...form, gender:e.target.value})}><option>Male</option><option>Female</option></select></label><label>Phone<input required value={form.phone} onChange={(e) => setForm({...form, phone:e.target.value})} /></label><label>Department<select value={form.department} onChange={(e) => setForm({...form, department:e.target.value})}>{['Cardiology','Neurology','Dermatology','Orthopedics','Pediatrics'].map(d => <option key={d}>{d}</option>)}</select></label><label>Status<select value={form.status} onChange={(e) => setForm({...form, status:e.target.value})}><option>Outpatient</option><option>Admitted</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Add patient</button></div></form></Modal>
}

function AppointmentModal({ onClose, onSave }) {
  const [form, setForm] = useState({ patient: '', doctor: 'Dr. Sarah Wilson', department: 'Cardiology', date: '2026-12-08', time: '09:30', status: 'Confirmed' })
  const submit = (e) => { e.preventDefault(); onSave(form) }
  return <Modal title="New appointment" onClose={onClose}><form className="form-grid" onSubmit={submit}><label>Patient name<input required value={form.patient} onChange={(e) => setForm({...form, patient:e.target.value})} /></label><label>Doctor<select value={form.doctor} onChange={(e) => setForm({...form, doctor:e.target.value})}><option>Dr. Sarah Wilson</option><option>Dr. James Brown</option><option>Dr. Emily Davis</option><option>Dr. Michael Lee</option></select></label><label>Department<select value={form.department} onChange={(e) => setForm({...form, department:e.target.value})}>{['Cardiology','Neurology','Dermatology','Orthopedics'].map(d => <option key={d}>{d}</option>)}</select></label><label>Date<input required type="date" value={form.date} onChange={(e) => setForm({...form, date:e.target.value})} /></label><label>Time<input required type="time" value={form.time} onChange={(e) => setForm({...form, time:e.target.value})} /></label><label>Status<select value={form.status} onChange={(e) => setForm({...form, status:e.target.value})}><option>Confirmed</option><option>Pending</option><option>Completed</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Create appointment</button></div></form></Modal>
}

export default App
