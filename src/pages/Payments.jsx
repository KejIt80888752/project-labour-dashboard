import { useState } from 'react'
import { useStore, uid } from '../store.jsx'
import { Badge, Card, Empty, Icon, PageHead } from '../components/ui.jsx'
import { downloadCsv, money } from '../lib.js'

const FOLLOW_STATUSES = ['Due', 'Scheduled', 'Overdue', 'Paid']

export default function Payments() {
  const { db, update } = useStore()
  const [copied, setCopied] = useState('')
  const [f, setF] = useState({ person: '', project: db.projects[0]?.name || '', due: '', amount: '' })

  const setStatus = (id, status) => update((d) => {
    const x = d.followups.find((y) => y.id === id)
    if (x) x.status = status
    return d
  })

  const add = (e) => {
    e.preventDefault()
    if (!f.person.trim() || !f.due || !f.amount) return
    update((d) => {
      d.followups.push({ id: uid('f'), person: f.person.trim(), project: f.project, due: f.due, amount: Number(f.amount) || 0, status: 'Due' })
      return d
    })
    setF({ ...f, person: '', due: '', amount: '' })
  }

  const csvAll = () => downloadCsv('payment-followups.csv', ['Person', 'Project', 'Due', 'Amount', 'Status'],
    db.followups.map((x) => [x.person, x.project, x.due, x.amount, x.status]))

  const csvOne = (x) => downloadCsv(`payment-${x.person.toLowerCase().replace(/\s+/g, '-')}.csv`, ['Person', 'Project', 'Due', 'Amount', 'Status'],
    [[x.person, x.project, x.due, x.amount, x.status]])

  const copyMessage = async (x) => {
    const text = `Hi ${x.person}, payment of ${money(x.amount)} for ${x.project} is due on ${x.due}. Status: ${x.status}.`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(x.id)
      setTimeout(() => setCopied(''), 1600)
    } catch { setCopied('blocked') }
  }

  const due = db.followups.filter((x) => x.status !== 'Paid')
  const total = due.reduce((a, x) => a + x.amount, 0)

  return (
    <>
      <PageHead
        title="Payment follow-ups"
        sub="Track payments due to people. Download the sheet or copy a message to share it."
        action={<button className="btn ghost" onClick={csvAll}><Icon name="download" size={16} /> Download all (Excel)</button>}
      />
      <div className="kpi-grid two">
        <div className="kpi tone-amber"><div><div className="kpi-v">{due.length}</div><div className="kpi-l">Open follow-ups</div></div></div>
        <div className="kpi tone-rose"><div><div className="kpi-v">{money(total)}</div><div className="kpi-l">Amount still open</div></div></div>
      </div>
      <Card>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Person</th><th>Project</th><th>Due</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {db.followups.map((x) => (
                <tr key={x.id}>
                  <td className="strong">{x.person}</td><td>{x.project}</td><td>{x.due}</td><td>{money(x.amount)}</td>
                  <td>
                    <select className="mini" value={x.status} onChange={(e) => setStatus(x.id, e.target.value)}>
                      {FOLLOW_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <span className="sp"><Badge status={x.status} /></span>
                  </td>
                  <td className="actions">
                    <button className="btn sm ghost" onClick={() => csvOne(x)}>Excel</button>
                    <button className="btn sm ghost" onClick={() => copyMessage(x)}>{copied === x.id ? 'Copied' : 'Copy message'}</button>
                  </td>
                </tr>
              ))}
              {!db.followups.length && <tr><td colSpan={6}><Empty text="No follow-ups." /></td></tr>}
            </tbody>
          </table>
        </div>
        {copied === 'blocked' && <div className="error">Copy is blocked here. Select the text instead.</div>}
        <div className="note">Sharing is manual: download the sheet or copy the message and send it yourself.</div>
      </Card>
      <Card title="Add follow-up">
        <form className="form-grid" onSubmit={add}>
          <label className="field"><span>Person</span><input value={f.person} onChange={(e) => setF({ ...f, person: e.target.value })} /></label>
          <label className="field"><span>Project</span>
            <select value={f.project} onChange={(e) => setF({ ...f, project: e.target.value })}>
              {db.projects.map((p) => <option key={p.id}>{p.name}</option>)}
            </select></label>
          <label className="field"><span>Due</span><input type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></label>
          <label className="field"><span>Amount (₹)</span><input type="number" min="0" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></label>
          <div className="form-actions"><button className="btn primary" type="submit">Add follow-up</button></div>
        </form>
      </Card>
    </>
  )
}
