import { useState } from 'react'
import { useStore, uid } from '../store.jsx'
import { Card, Empty, Icon, Kpi, PageHead } from '../components/ui.jsx'
import { downloadCsv } from '../lib.js'

const KINDS = ['Joiner', 'Leaver', 'Relieving']

export default function Staff() {
  const { db, update } = useStore()
  const [f, setF] = useState({ kind: 'Joiner', name: '', date: '' })
  const count = (k) => db.staff.filter((s) => s.kind === k).length

  const add = (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.date) return
    update((d) => {
      d.staff.push({ id: uid('st'), kind: f.kind, name: f.name.trim(), date: f.date })
      return d
    })
    setF({ ...f, name: '', date: '' })
  }

  const remove = (id) => update((d) => { d.staff = d.staff.filter((s) => s.id !== id); return d })

  return (
    <>
      <PageHead
        title="Joiners, leavers & relieving"
        sub="Record staff movements"
        action={<button className="btn ghost" onClick={() => downloadCsv('staff-movements.csv', ['Type', 'Name', 'Date'], db.staff.map((s) => [s.kind, s.name, s.date]))}><Icon name="download" size={16} /> Download (Excel)</button>}
      />
      <div className="kpi-grid three">
        <Kpi label="Joiners" value={count('Joiner')} tone="green" icon="user" />
        <Kpi label="Leavers" value={count('Leaver')} tone="rose" icon="logout" />
        <Kpi label="Relieving" value={count('Relieving')} tone="amber" icon="user" />
      </div>
      <Card>
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Type</th><th>Name</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {db.staff.map((s) => (
                <tr key={s.id}>
                  <td><span className={`badge k-${s.kind.toLowerCase()}`}>{s.kind}</span></td>
                  <td className="strong">{s.name}</td><td>{s.date}</td>
                  <td className="actions"><button className="btn sm danger" onClick={() => remove(s.id)}>Remove</button></td>
                </tr>
              ))}
              {!db.staff.length && <tr><td colSpan={4}><Empty text="No entries." /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Add entry">
        <form className="form-grid" onSubmit={add}>
          <label className="field"><span>Type</span>
            <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
              {KINDS.map((k) => <option key={k}>{k}</option>)}
            </select></label>
          <label className="field"><span>Name</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="field"><span>Date</span><input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <div className="form-actions"><button className="btn primary" type="submit">Add</button></div>
        </form>
      </Card>
    </>
  )
}
