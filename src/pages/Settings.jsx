import { useState } from 'react'
import { MODULES, ROLE_LABEL } from '../data.js'
import { useStore, uid } from '../store.jsx'
import { Badge, Card, Icon, PageHead } from '../components/ui.jsx'

const ROLES = ['supervisor', 'admin', 'super']

export default function Settings() {
  const { db, update, user, resetDemo } = useStore()
  const [f, setF] = useState({ name: '', email: '', designation: '', role: 'supervisor', password: '' })
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const edit = (id, fn) => update((d) => {
    const u = d.users.find((x) => x.id === id)
    if (u) fn(u)
    return d
  })

  const add = (e) => {
    e.preventDefault()
    const email = f.email.trim().toLowerCase()
    if (!f.name.trim() || !email || !f.password) { setErr('Name, email and password are required.'); return }
    if (db.users.some((u) => u.email === email)) { setErr('This email already has a login.'); return }
    update((d) => {
      d.users.push({ id: uid('u'), name: f.name.trim(), email, password: f.password, role: f.role, designation: f.designation.trim() || ROLE_LABEL[f.role], active: true })
      return d
    })
    setF({ name: '', email: '', designation: '', role: 'supervisor', password: '' })
    setErr('')
    setMsg('Login created.')
    setTimeout(() => setMsg(''), 2000)
  }

  const remove = (id) => {
    if (id === user.id) return
    update((d) => { d.users = d.users.filter((u) => u.id !== id); return d })
  }

  const isSelf = (u) => u.email === user.email

  return (
    <>
      <PageHead
        title="Settings & logins"
        sub="Every login, its name, designation, role and what it can open. Only Super Admin sees this page."
        action={<button className="btn ghost" onClick={() => { if (confirm('Reset all data to the sample data?')) resetDemo() }}>Reset sample data</button>}
      />

      <Card title={`All logins (${db.users.length})`}>
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Name</th><th>Email (login ID)</th><th>Designation</th><th>Role</th><th>Status</th><th>Password</th><th></th></tr>
            </thead>
            <tbody>
              {db.users.map((u) => (
                <tr key={u.id}>
                  <td className="strong">{u.name}{isSelf(u) && <span className="you">You</span>}</td>
                  <td>{u.email}</td>
                  <td>{u.designation}</td>
                  <td>
                    <select className="mini" value={u.role} disabled={isSelf(u)} onChange={(e) => edit(u.id, (x) => { x.role = e.target.value })}>
                      {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                    </select>
                  </td>
                  <td>
                    <button className={`toggle ${u.active ? 'on' : ''}`} disabled={isSelf(u)} onClick={() => edit(u.id, (x) => { x.active = !x.active })}>
                      <span /> {u.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td>
                    <button className="btn sm ghost" onClick={() => edit(u.id, (x) => { x.password = 'demo123' })}>Reset to demo123</button>
                  </td>
                  <td className="actions">
                    <button className="btn sm danger" disabled={isSelf(u)} onClick={() => remove(u.id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="note">Passwords are kept in this browser for the demo only. A real system needs a secure backend login.</div>
      </Card>

      <Card title="Add a login">
        <form className="form-grid" onSubmit={add}>
          <label className="field"><span>Full name *</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Murugan S" /></label>
          <label className="field"><span>Email (login ID) *</span><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@company.com" /></label>
          <label className="field"><span>Designation</span><input value={f.designation} onChange={(e) => setF({ ...f, designation: e.target.value })} placeholder="e.g. Site Supervisor" /></label>
          <label className="field"><span>Role *</span>
            <select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select></label>
          <label className="field"><span>Password *</span><input value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="Set a password" /></label>
          <div className="form-actions"><button className="btn primary" type="submit"><Icon name="plus" size={16} /> Create login</button></div>
          {err && <div className="error full">{err}</div>}
          {msg && <div className="ok full">{msg}</div>}
        </form>
      </Card>

      <Card title="What each role can open">
        <div className="table-wrap">
          <table className="tbl matrix">
            <thead>
              <tr><th>Module</th>{ROLES.map((r) => <th key={r}>{ROLE_LABEL[r]}</th>)}</tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m.id}>
                  <td className="strong">{m.label} <span className="muted small">{m.group}</span></td>
                  {ROLES.map((r) => (
                    <td key={r} className={m.roles.includes(r) ? 'yes' : 'no'}>
                      {m.roles.includes(r) ? <Icon name="check" size={16} /> : <span>&ndash;</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="note">Projects: Admin can view only. Create project and edit details: Supervisor and Super Admin.</div>
      </Card>
    </>
  )
}
