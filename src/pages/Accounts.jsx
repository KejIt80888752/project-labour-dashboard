import { useState } from 'react'
import { useStore, uid } from '../store.jsx'
import { Badge, Card, Empty, Icon, Kpi, PageHead } from '../components/ui.jsx'
import { money } from '../lib.js'

export default function Accounts({ mode }) {
  return mode === 'salary' ? <Salary /> : <Releases />
}

function Releases() {
  const { db, update, user } = useStore()
  const canApprove = user.role === 'admin' || user.role === 'super'
  const [f, setF] = useState({ project: db.projects[0]?.name || '', request: '', amount: '' })
  const [err, setErr] = useState('')

  const setApproval = (id, approval) => update((d) => {
    const r = d.releases.find((x) => x.id === id)
    if (r) r.approval = approval
    return d
  })

  const add = (e) => {
    e.preventDefault()
    if (!f.request.trim() || !f.amount) { setErr('Request and amount are required.'); return }
    update((d) => {
      d.releases.push({ id: uid('r'), project: f.project, request: f.request.trim(), amount: Number(f.amount) || 0, approval: 'Pending', date: new Date().toISOString().slice(0, 10) })
      return d
    })
    setF({ ...f, request: '', amount: '' })
    setErr('')
  }

  const pending = db.releases.filter((r) => r.approval === 'Pending')
  const approved = db.releases.filter((r) => r.approval === 'Approved')

  return (
    <>
      <PageHead title="Amount releases" sub="Requests for money to projects. Admin approves or rejects them." />
      <div className="kpi-grid three">
        <Kpi label="Pending approval" value={pending.length} tone="amber" icon="calc" />
        <Kpi label="Pending amount" value={money(pending.reduce((a, r) => a + r.amount, 0))} tone="rose" icon="wallet" />
        <Kpi label="Approved amount" value={money(approved.reduce((a, r) => a + r.amount, 0))} tone="green" icon="check" />
      </div>
      <Card title="Release requests">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Date</th><th>Project</th><th>Request</th><th>Amount</th><th>Approval</th><th></th></tr></thead>
            <tbody>
              {db.releases.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td><td className="strong">{r.project}</td><td>{r.request}</td><td>{money(r.amount)}</td>
                  <td><Badge status={r.approval} /></td>
                  <td className="actions">
                    {canApprove && r.approval === 'Pending' && (
                      <>
                        <button className="btn sm ok-btn" onClick={() => setApproval(r.id, 'Approved')}><Icon name="check" size={14} /> Approve</button>
                        <button className="btn sm danger" onClick={() => setApproval(r.id, 'Rejected')}><Icon name="x" size={14} /> Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {!db.releases.length && <tr><td colSpan={6}><Empty text="No requests yet." /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="New release request">
        <form className="form-grid" onSubmit={add}>
          <label className="field"><span>Project</span>
            <select value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}>
              {db.projects.map((p) => <option key={p.id}>{p.name}</option>)}
            </select></label>
          <label className="field"><span>Request</span><input value={f.request} onChange={(e) => setF({ ...f, request: e.target.value })} placeholder="e.g. Week 3 wages" /></label>
          <label className="field"><span>Amount (₹)</span><input type="number" min="0" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></label>
          <div className="form-actions"><button className="btn primary" type="submit">Add request</button></div>
          {err && <div className="error full">{err}</div>}
        </form>
      </Card>
    </>
  )
}

function Salary() {
  const { db, update, user } = useStore()
  const names = [...new Set(db.projects.flatMap((p) => p.labours))].sort()
  const [f, setF] = useState({ labour: names[0] || '', project: db.projects[0]?.name || '', days: '', rate: '' })
  const total = db.salary.reduce((a, s) => a + s.days * s.rate, 0)
  const released = db.salary.filter((s) => s.status === 'Released').reduce((a, s) => a + s.days * s.rate, 0)

  const add = (e) => {
    e.preventDefault()
    if (!f.labour || !f.days || !f.rate) return
    update((d) => {
      d.salary.push({ id: uid('s'), labour: f.labour, project: f.project, days: Number(f.days), rate: Number(f.rate), status: 'Pending' })
      return d
    })
    setF({ ...f, days: '', rate: '' })
  }

  const release = (id) => update((d) => {
    const s = d.salary.find((x) => x.id === id)
    if (s) s.status = 'Released'
    return d
  })

  return (
    <>
      <PageHead title="Salary calculation" sub="Days worked × daily rate. Super Admin releases the salary." />
      <div className="kpi-grid three">
        <Kpi label="Total calculated" value={money(total)} tone="blue" icon="calc" />
        <Kpi label="Released" value={money(released)} tone="green" icon="check" />
        <Kpi label="Entries" value={db.salary.length} tone="violet" icon="users" />
      </div>
      <Card title="Salary entries">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Labour</th><th>Project</th><th>Days</th><th>Daily rate</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {db.salary.map((s) => (
                <tr key={s.id}>
                  <td className="strong">{s.labour}</td><td>{s.project}</td><td>{s.days}</td><td>{money(s.rate)}</td>
                  <td>{money(s.days * s.rate)}</td><td><Badge status={s.status} /></td>
                  <td className="actions">
                    {user.role === 'super' && s.status === 'Pending' && (
                      <button className="btn sm" onClick={() => release(s.id)}>Release</button>
                    )}
                  </td>
                </tr>
              ))}
              {!db.salary.length && <tr><td colSpan={7}><Empty text="No salary entries." /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Add salary entry">
        <form className="form-grid" onSubmit={add}>
          <label className="field"><span>Labour</span>
            <select value={f.labour} onChange={(e) => setF({ ...f, labour: e.target.value })}>
              {names.map((n) => <option key={n}>{n}</option>)}
            </select></label>
          <label className="field"><span>Project</span>
            <select value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}>
              {db.projects.map((p) => <option key={p.id}>{p.name}</option>)}
            </select></label>
          <label className="field"><span>Days worked</span><input type="number" min="0" value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} /></label>
          <label className="field"><span>Daily rate (₹)</span><input type="number" min="0" value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} /></label>
          <div className="form-actions"><button className="btn primary" type="submit">Add entry</button></div>
        </form>
      </Card>
    </>
  )
}
