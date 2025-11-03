import React, { useState, useEffect } from "react"
import { Routes, Route, Link, useNavigate } from "react-router-dom"

const LS = {
  get(key, def) { return JSON.parse(localStorage.getItem(key) || JSON.stringify(def)) },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)) }
}

function seedData() {
  if (!localStorage.getItem('schs')) {
    LS.set('schs', [
      { id: 's1', title: 'Merit Scholarship', provider: 'College Foundation', amount: '₹50,000', deadline: '2025-12-15', desc: 'For top students' },
      { id: 's2', title: 'Need-Based Aid', provider: 'Alumni Trust', amount: '₹30,000', deadline: '2025-11-30', desc: 'For students in need' }
    ])
  }
}
seedData()

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scholarships" element={<Scholarships />} />
          <Route path="/about" element={<About />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <h2 className="brand"><Link to="/">Scholarship Portal</Link></h2>
        <nav className="nav">
          <Link to="/scholarships">Scholarships</Link>
          <Link to="/about">About</Link>
          <Link to="/admin">Admin</Link>
          <Link to="/login">Login</Link>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return <footer className="footer"><div className="container">© {new Date().getFullYear()} Scholarship Portal</div></footer>
}

function Home() {
  return (
    <section>
      <h1>Welcome</h1>
      <p>Simple React + Vite scholarship portal demo. Data saved in localStorage.</p>
      <Link className="btn" to="/scholarships">Browse Scholarships</Link>
    </section>
  )
}

function Scholarships() {
  const [list, setList] = useState(() => LS.get('schs', []))
  const [showApply, setShowApply] = useState(null)

  useEffect(() => { LS.set('schs', list) }, [list])

  function addSample() {
    const s = { id: 's' + Date.now(), title: 'New Scholarship', provider: 'You', amount: '₹10,000', deadline: '2026-01-01', desc: 'Sample' }
    setList(prev => [s, ...prev])
  }

  return (
    <section>
      <div className="flex-row">
        <h2>Scholarships</h2>
        <div><button onClick={addSample} className="btn small">Add sample</button></div>
      </div>

      <div className="grid">
        {list.map(s => (
          <div key={s.id} className="card">
            <h3>{s.title}</h3>
            <p className="small">{s.provider} • {s.amount} • {s.deadline}</p>
            <p>{s.desc}</p>
            <div className="actions">
              <button onClick={() => setShowApply(s)} className="btn">Apply</button>
            </div>
          </div>
        ))}
      </div>

      {showApply && <ApplyModal scholarship={showApply} onClose={() => setShowApply(null)} />}
    </section>
  )
}

function ApplyModal({ scholarship, onClose }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  function submit() {
    if (!name || !email) return alert('Fill name and email')
    const apps = LS.get('apps', [])
    apps.unshift({ id: 'a' + Date.now(), schId: scholarship.id, name, email, status: 'submitted', time: new Date().toISOString() })
    LS.set('apps', apps)
    alert('Application submitted (mock)')
    onClose()
  }

  return (
    <div className="modal">
      <div className="modal-card">
        <h3>Apply — {scholarship.title}</h3>
        <label>Name<input value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Email<input value={email} onChange={e => setEmail(e.target.value)} /></label>
        <div className="modal-actions">
          <button onClick={onClose} className="btn alt">Cancel</button>
          <button onClick={submit} className="btn">Submit</button>
        </div>
      </div>
    </div>
  )
}

function Admin() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [deadline, setDeadline] = useState('')
  const [list, setList] = useState(() => LS.get('schs', []))
  const apps = LS.get('apps', [])

  useEffect(() => LS.set('schs', list), [list])

  function add() {
    if (!title) return alert('Enter title')
    const s = { id: 's' + Date.now(), title, provider: 'Admin', amount, deadline, desc: '' }
    setList(prev => [s, ...prev])
    setTitle(''); setAmount(''); setDeadline('')
  }

  return (
    <section>
      <h2>Admin</h2>
      <div className="card">
        <label>Title<input value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label>Amount<input value={amount} onChange={e => setAmount(e.target.value)} /></label>
        <label>Deadline<input value={deadline} onChange={e => setDeadline(e.target.value)} placeholder="YYYY-MM-DD" /></label>
        <div style={{ textAlign: 'right' }}><button onClick={add} className="btn">Create</button></div>
      </div>

      <h3>Applications</h3>
      <div className="grid">
        {apps.length === 0 ? <p>No applications</p> : apps.map(a => (
          <div className="card" key={a.id}><b>{a.name}</b><p className="small">{a.email} • {a.time}</p><p>For: {a.schId}</p></div>
        ))}
      </div>
    </section>
  )
}

function Register() {
  const navigate = useNavigate()
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pass, setPass] = useState('')

  function submit() {
    const users = LS.get('users', [])
    if (users.find(u => u.email === email)) return alert('User exists')
    users.unshift({ id: 'u' + Date.now(), name, email, pass })
    LS.set('users', users)
    alert('Registered')
    navigate('/login')
  }

  return (
    <section>
      <h2>Register</h2>
      <div className="card">
        <label>Name<input value={name} onChange={e => setName(e.target.value)} /></label>
        <label>Email<input value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input value={pass} onChange={e => setPass(e.target.value)} type="password" /></label>
        <div style={{ textAlign: 'right' }}><button onClick={submit} className="btn">Register</button></div>
      </div>
    </section>
  )
}

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(''); const [pass, setPass] = useState('')

  function submit() {
    const users = LS.get('users', [])
    const u = users.find(x => x.email === email && x.pass === pass)
    if (!u) return alert('Invalid')
    LS.set('currentUser', u)
    alert('Logged in')
    navigate('/')
  }

  return (
    <section>
      <h2>Login</h2>
      <div className="card">
        <label>Email<input value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input value={pass} onChange={e => setPass(e.target.value)} type="password" /></label>
        <div style={{ textAlign: 'right' }}><button onClick={submit} className="btn">Login</button></div>
      </div>
    </section>
  )
}

function About() {
  return <section>
    <h2>About</h2>
    <h3> Welcome to our Scholarship Portal!</h3>
    <p>
      This platform is designed to connect students with scholarship opportunities that can help them achieve their educational goals.
       Whether you're looking for merit-based awards, need-based assistance, or scholarships for specific fields of study, our portal aims to make the search and application process as seamless as possible.
    </p>
    </section>
}