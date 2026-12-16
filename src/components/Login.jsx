import { useState } from 'react'
import { ROLE_LABEL } from '../data.js'
import { useStore } from '../store.jsx'
import { Icon } from './ui.jsx'

export default function Login() {
  const { db, setUser } = useStore()
  const users = db.users.filter((u) => u.active)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const found = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
    if (!found) {
      setError('Email or password is not correct.')
      return
    }
    setError('')
    setUser({ id: found.id, email: found.email, name: found.name, role: found.role })
  }

  const fill = (u) => {
    setEmail(u.email)
    setPassword(u.password)
    setError('')
  }

  return (
    <div className="login">
      <aside className="login-brand">
        <div className="login-logo">PL</div>
        <h1>Project &amp; Labour<br />Dashboard</h1>
        <p>One place to track projects, labours, materials, releases, salary and payments.</p>
        <ul className="login-points">
          <li><span><Icon name="folder" size={16} /></span>Project-wise report with status</li>
          <li><span><Icon name="users" size={16} /></span>Labours and materials per project</li>
          <li><span><Icon name="wallet" size={16} /></span>Approvals for amount releases</li>
          <li><span><Icon name="download" size={16} /></span>Excel-ready payment sheets</li>
        </ul>
        <div className="login-foot">Demo workspace. Sample data only.</div>
      </aside>

      <main className="login-form-wrap">
        <form className="login-card" onSubmit={submit}>
          <h2>Welcome back</h2>
          <p className="sub">Sign in to continue to your dashboard.</p>

          <label className="field">
            <span>Email</span>
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" required />
          </label>

          <label className="field">
            <span>Password</span>
            <div className="pw">
              <input type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required />
              <button type="button" className="pw-toggle" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
            </div>
          </label>

          {error && <div className="error">{error}</div>}

          <button className="btn primary block" type="submit">Sign in</button>

          <div className="demo">
            <div className="demo-t">Demo accounts</div>
            <div className="demo-grid">
              {users.map((u) => (
                <button key={u.email} type="button" className="demo-btn" onClick={() => fill(u)}>
                  <strong>{ROLE_LABEL[u.role]}</strong>
                  <span>{u.name} &middot; {u.designation}</span>
                </button>
              ))}
            </div>
            <div className="note">Demo password for all accounts: demo123. Accounts are managed in Settings &amp; logins.</div>
          </div>
        </form>
      </main>
    </div>
  )
}
