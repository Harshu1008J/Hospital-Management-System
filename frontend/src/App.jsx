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

const accountStorageKey = 'medicore-local-accounts'
const sessionStorageKey = 'medicore-local-session'

function readStoredValue(key, fallback) {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStoredValue(key, initialValue))

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getInitials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function accountDataKey(email, collection) {
  return `medicore-${encodeURIComponent(email)}-${collection}`
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Password protection requires a secure browser context. Open this site on localhost or HTTPS.')
  }
  const bytes = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return hash
}

function App() {
  const [user, setUser] = useState(() => readStoredValue(sessionStorageKey, null))

  const authenticate = (profile) => {
    localStorage.setItem(sessionStorageKey, JSON.stringify(profile))
    setUser(profile)
  }

  const signOut = () => {
    localStorage.removeItem(sessionStorageKey)
    setUser(null)
  }

  if (!user) {
    return <AuthPage onAuthenticated={authenticate} />
  }

  return <Workspace key={user.email} user={user} onSignOut={signOut} />
}

function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const changeMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const email = form.email.trim().toLowerCase()
      const accounts = readStoredValue(accountStorageKey, [])

      if (mode === 'signup') {
        if (form.password.length < 8) {
          setError('Use a password with at least 8 characters.')
          return
        }
        if (form.password !== form.confirmPassword) {
          setError('The passwords do not match.')
          return
        }
        if (accounts.some((account) => account.email === email)) {
          setError('An account with this email already exists. Please sign in instead.')
          return
        }

        const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
        const passwordHash = await hashPassword(form.password, salt)
        const name = form.name.trim()
        const profile = { name, email }
        localStorage.setItem(accountStorageKey, JSON.stringify([...accounts, { ...profile, salt, passwordHash }]))
        onAuthenticated(profile)
        return
      }

      const account = accounts.find((item) => item.email === email)
      if (!account || await hashPassword(form.password, account.salt) !== account.passwordHash) {
        setError('Email or password is incorrect.')
        return
      }
      onAuthenticated({ name: account.name, email: account.email })
    } catch (storageError) {
      setError(storageError instanceof Error ? storageError.message : 'Unable to save account data in this browser.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <div className="auth-brand"><span className="brand-mark">+</span><span>MediCore</span></div>
        <div className="showcase-copy">
          <span className="eyebrow">HOSPITAL WORKSPACE</span>
          <h1>Care operations,<br />all in one place.</h1>
          <p>Organize patient details and appointments in a simple workspace that stays in your browser.</p>
        </div>
        <div className="showcase-footer"><span className="showcase-check">✓</span> Your demo records stay on this device.</div>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <span className="auth-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
          <h2>{mode === 'login' ? 'Sign in to MediCore' : 'Create your account'}</h2>
          <p className="auth-description">{mode === 'login' ? 'Enter your details to access your workspace.' : 'Set up a local account to start managing your records.'}</p>

          <form onSubmit={submit}>
            {mode === 'signup' && (
              <label className="auth-label">Full name
                <input autoComplete="name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" />
              </label>
            )}
            <label className="auth-label">Email address
              <input autoComplete="email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
            </label>
            <label className="auth-label">Password
              <input autoComplete={mode === 'login' ? 'current-password' : 'new-password'} type="password" minLength={mode === 'signup' ? 8 : undefined} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'} />
            </label>
            {mode === 'signup' && (
              <label className="auth-label">Confirm password
                <input autoComplete="new-password" type="password" minLength={8} required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} placeholder="Enter your password again" />
              </label>
            )}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
            <button onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Sign up' : 'Sign in'}</button>
          </p>
          <p className="auth-notice">Local demo authentication only. Accounts and records are stored in this browser and are not protected by a server.</p>
        </div>
      </section>
    </main>
  )
}

function Workspace({ user, onSignOut }) {
  const [section, setSection] = useState('Dashboard')
  const [patients, setPatients] = useLocalStorage(accountDataKey(user.email, 'patients'), [])
  const [appointments, setAppointments] = useLocalStorage(accountDataKey(user.email, 'appointments'), [])
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null)
  const today = getLocalDateString()
  const appointmentsToday = appointments.filter((item) => item.date === today)

  const nav = [
    ['Dashboard', 'grid'], ['Appointments', 'calendar'], ['Patients', 'patients'],
    ['Doctors', 'doctors'], ['Departments', 'departments'], ['Billing', 'billing'],
    ['Reports', 'reports'], ['Settings', 'settings']
  ]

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
          <strong>Local demo</strong>
          <span>Your data stays in this browser.</span>
        </div>
        <div className="profile-mini">
          <div className="avatar">{getInitials(user.name)}</div>
          <div><strong>{user.name}</strong><span>{user.email}</span></div>
          <button aria-label="Sign out" title="Sign out" onClick={onSignOut}>↪</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="search-box"><span>{icons.search}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patients and appointments..." /></div>
          <div className="top-actions">
            <button className="text-button sign-out-button" onClick={onSignOut}>Sign out</button>
            <div className="top-avatar">{getInitials(user.name)}</div>
          </div>
        </header>

        <div className="content">
          {section === 'Dashboard' && <Dashboard user={user} patients={patients} appointments={appointments} appointmentsToday={appointmentsToday} setModal={setModal} setSection={setSection} />}
          {section === 'Appointments' && <Appointments appointments={appointments} setAppointments={setAppointments} setModal={setModal} query={query} />}
          {section === 'Patients' && <Patients patients={patients} setPatients={setPatients} setModal={setModal} query={query} />}
          {section === 'Doctors' && <Doctors appointments={appointments} />}
          {section === 'Departments' && <Departments appointments={appointments} patients={patients} />}
          {section === 'Billing' && <Billing />}
          {section === 'Reports' && <Reports appointments={appointments} patients={patients} />}
          {section === 'Settings' && <Settings user={user} />}
        </div>
      </main>

      {modal === 'patient' && <PatientModal onClose={() => setModal(null)} onSave={(patient) => { setPatients((items) => [...items, { ...patient, id: crypto.randomUUID() }]); setModal(null) }} />}
      {modal === 'appointment' && <AppointmentModal onClose={() => setModal(null)} onSave={(appointment) => { setAppointments((items) => [...items, { ...appointment, id: crypto.randomUUID() }]); setModal(null) }} />}
    </div>
  )
}

function PageHeading({ title, subtitle, action }) {
  return <div className="page-heading"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

function Dashboard({ user, patients, appointments, appointmentsToday, setModal, setSection }) {
  const uniqueDoctors = new Set(appointments.map((item) => item.doctor.trim().toLowerCase()).filter(Boolean)).size
  const uniqueDepartments = new Set([...patients, ...appointments].map((item) => item.department.trim().toLowerCase()).filter(Boolean)).size
  const statCards = [
    ['Patients', patients.length, 'patients'],
    ["Today's appointments", appointmentsToday.length, 'calendar'],
    ['Doctors with appointments', uniqueDoctors, 'doctors'],
    ['Departments in use', uniqueDepartments, 'departments']
  ]
  const weekStart = new Date()
  weekStart.setHours(0, 0, 0, 0)
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const weeklyCounts = weekdays.map((_, dayIndex) => {
    const day = new Date(weekStart)
    day.setDate(weekStart.getDate() + dayIndex)
    const date = getLocalDateString(day)
    return appointments.filter((item) => item.date === date).length
  })
  const maxWeeklyCount = Math.max(...weeklyCounts, 1)

  return (
    <>
      <PageHeading title={`Welcome, ${user.name.split(/\s+/)[0]}`} subtitle="Your workspace updates as you add patients and appointments." action={<button className="primary-button" onClick={() => setModal('appointment')}><span>{icons.add}</span> New appointment</button>} />
      <div className="stats-grid">
        {statCards.map(([label, value, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-top"><span className={`stat-icon ${icon}`}>{icons[icon]}</span></div>
            <strong>{value}</strong><p>{label}</p>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel appointments-panel">
          <div className="panel-heading"><div><h2>Today's appointments</h2><p>{appointmentsToday.length} appointments scheduled</p></div><button onClick={() => setSection('Appointments')}>View all</button></div>
          <div className="appointment-list">
            {appointmentsToday.length === 0 && <p className="empty-message">No appointments today. Add an appointment to see it here.</p>}
            {appointmentsToday.map((item) => (
              <div className="appointment-row" key={item.id}>
                <div className="time">{formatTime(item.time)}</div>
                <div className="person-dot">{getInitials(item.patient)}</div>
                <div className="appointment-person"><strong>{item.patient}</strong><span>{item.department}</span></div>
                <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
                <button className="more" aria-label={`Remove ${item.patient} appointment`} onClick={() => setSection('Appointments')}>⋯</button>
              </div>
            ))}
          </div>
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>Appointments this week</h2><p>Based on your saved appointments</p></div></div>
          <div className="chart">
            {weeklyCounts.map((count, index) => (
              <div className="bar-wrap" key={weekdays[index]}>
                <div className="bar" title={`${count} appointments`} style={{ height: count ? `${Math.max(8, (count / maxWeeklyCount) * 100)}%` : '0%' }} />
                <span>{weekdays[index]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>Recent patients</h2><p>Patients you have entered</p></div><button onClick={() => setSection('Patients')}>View all</button></div>
        <Table columns={['Patient', 'Age', 'Gender', 'Department', 'Status']} rows={patients.slice(0, 5).map((patient) => [<PatientName key={patient.id} patient={patient} />, patient.age, patient.gender, patient.department, <span className={`status ${patient.status.toLowerCase()}`} key={patient.id}>{patient.status}</span>])} />
      </section>
    </>
  )
}

function formatTime(time) {
  if (!time) return ''
  const [hours, minutes] = time.split(':').map(Number)
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return time
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, hours, minutes))
}

function Table({ columns, rows }) {
  return <div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>
    {rows.length ? rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>) : <tr><td className="empty-table" colSpan={columns.length}>No records yet. Add information to see it here.</td></tr>}
  </tbody></table></div>
}

function PatientName({ patient }) {
  return <div className="patient-name"><div className="person-dot">{getInitials(patient.name)}</div><strong>{patient.name}</strong></div>
}

function Appointments({ appointments, setAppointments, setModal, query }) {
  const filtered = appointments.filter((appointment) => `${appointment.patient} ${appointment.doctor} ${appointment.department}`.toLowerCase().includes(query.toLowerCase()))
  const updateStatus = (id, status) => setAppointments((items) => items.map((item) => item.id === id ? { ...item, status } : item))
  return <>
    <PageHeading title="Appointments" subtitle="Schedule and manage patient visits." action={<button className="primary-button" onClick={() => setModal('appointment')}><span>{icons.add}</span> New appointment</button>} />
    <section className="panel">
      <Table columns={['Patient', 'Doctor', 'Department', 'Date', 'Time', 'Status', '']} rows={filtered.map((appointment) => [
        appointment.patient, appointment.doctor, appointment.department, appointment.date, formatTime(appointment.time),
        <select className={`status-select ${appointment.status.toLowerCase()}`} value={appointment.status} onChange={(event) => updateStatus(appointment.id, event.target.value)} key={appointment.id}>{['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select>,
        <button className="more" aria-label={`Delete ${appointment.patient} appointment`} key={appointment.id} onClick={() => setAppointments((items) => items.filter((item) => item.id !== appointment.id))}>×</button>
      ])} />
    </section>
  </>
}

function Patients({ patients, setPatients, setModal, query }) {
  const filtered = patients.filter((patient) => `${patient.name} ${patient.department} ${patient.phone}`.toLowerCase().includes(query.toLowerCase()))
  return <>
    <PageHeading title="Patients" subtitle="Manage patient records and registrations." action={<button className="primary-button" onClick={() => setModal('patient')}><span>{icons.add}</span> Add patient</button>} />
    <section className="panel">
      <Table columns={['Patient', 'Age', 'Gender', 'Phone', 'Department', 'Status', '']} rows={filtered.map((patient) => [
        <PatientName key={patient.id} patient={patient} />, patient.age, patient.gender, patient.phone, patient.department,
        <span className={`status ${patient.status.toLowerCase()}`} key={patient.id}>{patient.status}</span>,
        <button className="more" aria-label={`Delete ${patient.name}`} key={patient.id} onClick={() => setPatients((items) => items.filter((item) => item.id !== patient.id))}>×</button>
      ])} />
    </section>
  </>
}

function Doctors({ appointments }) {
  const doctors = new Map()
  appointments.forEach((appointment) => {
    const name = appointment.doctor.trim()
    if (!name) return
    const key = name.toLowerCase()
    const existing = doctors.get(key) || { name, departments: new Set(), appointments: 0 }
    if (appointment.department.trim()) existing.departments.add(appointment.department.trim())
    existing.appointments += 1
    doctors.set(key, existing)
  })
  const records = Array.from(doctors.values())
  return <>
    <PageHeading title="Doctors" subtitle="Doctor records are collected from appointments you enter." />
    {records.length === 0 ? <EmptyState message="No doctors to show yet. Enter a doctor when creating an appointment." /> : <div className="doctor-grid">{records.map((doctor) => <div className="doctor-card" key={doctor.name}><div className="doctor-avatar">{getInitials(doctor.name)}</div><strong>{doctor.name}</strong><span>{Array.from(doctor.departments).join(', ') || 'No department entered'}</span><div><b>{doctor.appointments} {doctor.appointments === 1 ? 'appointment' : 'appointments'}</b></div></div>)}</div>}
  </>
}

function Departments({ appointments, patients }) {
  const departments = new Map()
  ;[...patients, ...appointments].forEach((record) => {
    const name = record.department.trim()
    if (!name) return
    const key = name.toLowerCase()
    const department = departments.get(key) || { name, patients: 0, appointments: 0 }
    if ('age' in record) department.patients += 1
    if ('doctor' in record) department.appointments += 1
    departments.set(key, department)
  })
  const records = Array.from(departments.values())
  return <>
    <PageHeading title="Departments" subtitle="Departments are based on patient and appointment records." />
    {records.length === 0 ? <EmptyState message="No departments to show yet. Enter a department when adding a patient or appointment." /> : <div className="department-grid">{records.map((department) => <div className="department-card" key={department.name}><div className="department-icon">{icons.departments}</div><strong>{department.name}</strong><span>{department.patients} {department.patients === 1 ? 'patient' : 'patients'}</span><p>{department.appointments} {department.appointments === 1 ? 'appointment' : 'appointments'}</p></div>)}</div>}
  </>
}

function Billing() {
  return <>
    <PageHeading title="Billing" subtitle="Billing summaries appear here when billing records are available." />
    <EmptyState message="No billing records have been entered. This local demo does not include billing entry yet." />
  </>
}

function Reports({ appointments, patients }) {
  const departments = new Map()
  patients.forEach((patient) => {
    const name = patient.department.trim()
    if (!name) return
    const key = name.toLowerCase()
    const entry = departments.get(key) || { name, patients: 0 }
    entry.patients += 1
    departments.set(key, entry)
  })
  const records = Array.from(departments.values()).sort((a, b) => b.patients - a.patients)
  const maxCount = Math.max(...records.map((department) => department.patients), 1)
  return <>
    <PageHeading title="Reports" subtitle="Summaries are calculated from the records you have entered." />
    <div className="stats-grid report-stats">
      <div className="stat-card"><div className="stat-top"><span className="stat-icon patients">{icons.patients}</span></div><strong>{patients.length}</strong><p>Patient records</p></div>
      <div className="stat-card"><div className="stat-top"><span className="stat-icon calendar">{icons.calendar}</span></div><strong>{appointments.length}</strong><p>Appointment records</p></div>
      <div className="stat-card"><div className="stat-top"><span className="stat-icon departments">{icons.departments}</span></div><strong>{records.length}</strong><p>Departments with patients</p></div>
    </div>
    <section className="panel">
      <div className="panel-heading"><div><h2>Patients by department</h2><p>Calculated from your patient records</p></div></div>
      {records.length === 0 ? <p className="empty-message">No patient records available for reporting.</p> : records.map((department) => <div className="progress-row" key={department.name}><span>{department.name}</span><div><i style={{ width: `${(department.patients / maxCount) * 100}%` }} /></div><b>{department.patients}</b></div>)}
    </section>
  </>
}

function Settings({ user }) {
  return <>
    <PageHeading title="Settings" subtitle="Review your local demo account." />
    <section className="panel settings-panel">
      <h2>Account</h2>
      <div className="form-grid">
        <label>Name<input readOnly value={user.name} /></label>
        <label>Email<input readOnly value={user.email} /></label>
      </div>
      <p className="settings-note">Your account and records are stored in this browser only. Clearing this browser's site data will remove them.</p>
    </section>
  </>
}

function EmptyState({ message }) {
  return <section className="panel empty-state"><span className="empty-state-icon">▤</span><p>{message}</p></section>
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(event) => event.stopPropagation()}><div className="modal-heading"><h2>{title}</h2><button onClick={onClose} aria-label="Close dialog">×</button></div>{children}</div></div>
}

function PatientModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name: '', age: '', gender: '', phone: '', department: '', status: 'Outpatient' })
  const submit = (event) => {
    event.preventDefault()
    onSave({ ...form, name: form.name.trim(), department: form.department.trim(), age: Number(form.age) })
  }
  return <Modal title="Add new patient" onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <label>Full name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label>Age<input required type="number" min="0" max="130" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} /></label>
      <label>Gender<select required value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}><option value="" disabled>Choose gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label>
      <label>Phone<input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
      <label>Department<input required value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} placeholder="Enter a department" /></label>
      <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Outpatient</option><option>Admitted</option></select></label>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Add patient</button></div>
    </form>
  </Modal>
}

function AppointmentModal({ onClose, onSave }) {
  const [form, setForm] = useState({ patient: '', doctor: '', department: '', date: getLocalDateString(), time: '', status: 'Pending' })
  const submit = (event) => {
    event.preventDefault()
    onSave({ ...form, patient: form.patient.trim(), doctor: form.doctor.trim(), department: form.department.trim() })
  }
  return <Modal title="New appointment" onClose={onClose}>
    <form className="form-grid" onSubmit={submit}>
      <label>Patient name<input required value={form.patient} onChange={(event) => setForm({ ...form, patient: event.target.value })} /></label>
      <label>Doctor<input required value={form.doctor} onChange={(event) => setForm({ ...form, doctor: event.target.value })} placeholder="Enter doctor's name" /></label>
      <label>Department<input required value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} placeholder="Enter a department" /></label>
      <label>Date<input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
      <label>Time<input required type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} /></label>
      <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option></select></label>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">Create appointment</button></div>
    </form>
  </Modal>
}

export default App
