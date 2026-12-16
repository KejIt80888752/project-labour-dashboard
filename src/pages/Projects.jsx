import { useMemo, useState } from 'react'
import { STATUSES } from '../data.js'
import { useStore, uid } from '../store.jsx'
import { Badge, Card, Empty, Icon, PageHead } from '../components/ui.jsx'
import Modal from '../components/Modal.jsx'
import { splitList, uniq } from '../lib.js'

export default function Projects() {
  const { db, update, user } = useStore()
  const canEdit = user.role === 'supervisor' || user.role === 'super'
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [selId, setSelId] = useState(db.projects[0]?.id || null)
  const [creating, setCreating] = useState(false)

  const list = useMemo(() => db.projects.filter((p) =>
    (!status || p.status === status) &&
    (!q || [p.name, p.client, p.supervisor].join(' ').toLowerCase().includes(q.toLowerCase()))), [db.projects, q, status])

  const sel = db.projects.find((p) => p.id === selId) || null

  const patch = (id, fn) => update((d) => {
    const p = d.projects.find((x) => x.id === id)
    if (p) fn(p)
    return d
  })

  return (
    <>
      <PageHead
        title="Projects"
        sub="Pick a project to see labours, materials, deadline and ETA"
        action={canEdit && <button className="btn primary" onClick={() => setCreating(true)}><Icon name="plus" size={16} /> New project</button>}
      />

      <div className="split">
        <Card>
          <div className="toolbar">
            <input className="search grow" placeholder="Search project, client, supervisor" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="chips">
              <button className={`chip ${!status ? 'on' : ''}`} onClick={() => setStatus('')}>All</button>
              {STATUSES.map((s) => (
                <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{s}</button>
              ))}
            </div>
          </div>
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Project</th><th>Client</th><th>Status</th><th>Labours</th><th>Deadline</th></tr></thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className={`pick ${selId === p.id ? 'sel' : ''}`} onClick={() => setSelId(p.id)}>
                    <td className="strong">{p.name}</td><td>{p.client}</td><td><Badge status={p.status} /></td>
                    <td>{p.labours.length}</td><td>{p.deadline}</td>
                  </tr>
                ))}
                {!list.length && <tr><td colSpan={5}><Empty text="No projects match." /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          {!sel ? <Empty text="Select a project." /> : (
            <ProjectDetail key={sel.id} project={sel} canEdit={canEdit} onPatch={(fn) => patch(sel.id, fn)} />
          )}
        </Card>
      </div>

      {creating && <CreateProject onClose={() => setCreating(false)} onCreated={(id) => { setSelId(id); setCreating(false) }} />}
    </>
  )
}

function ProjectDetail({ project: p, canEdit, onPatch }) {
  const [form, setForm] = useState({ status: p.status, deadline: p.deadline, eta: p.eta, progress: p.progress, hours: p.hours })
  const [newLab, setNewLab] = useState('')
  const [newMat, setNewMat] = useState('')
  const [saved, setSaved] = useState(false)

  const save = () => {
    onPatch((x) => Object.assign(x, {
      status: form.status,
      deadline: form.deadline || x.deadline,
      eta: form.eta || x.eta,
      progress: Math.max(0, Math.min(100, Number(form.progress) || 0)),
      hours: Math.max(0, Number(form.hours) || 0),
    }))
    setSaved(true)
    setTimeout(() => setSaved(false), 1600)
  }

  return (
    <div className="detail">
      <div className="detail-h">
        <div>
          <h2>{p.name}</h2>
          <div className="muted">{p.client} · Supervisor: {p.supervisor}</div>
        </div>
        <Badge status={p.status} />
      </div>

      <div className="prog">
        <div className="prog-l"><span>Progress</span><strong>{p.progress}%</strong></div>
        <div className="track big"><div className="fill f-labour" style={{ width: `${p.progress}%` }} /></div>
      </div>

      <div className="facts">
        <div><span>Deadline</span><strong>{p.deadline}</strong></div>
        <div><span>ETA</span><strong>{p.eta}</strong></div>
        <div><span>Time taken</span><strong>{p.hours} hrs</strong></div>
        <div><span>Profit / Loss</span><strong className="pending">Pending</strong></div>
      </div>

      <div className="blk">
        <div className="blk-t">Labours <span className="count">{p.labours.length}</span></div>
        <div className="chips-wrap">
          {p.labours.map((l) => (
            <span className="tag" key={l}>{l}{canEdit && <button onClick={() => onPatch((x) => { x.labours = x.labours.filter((y) => y !== l) })}>&times;</button>}</span>
          ))}
          {!p.labours.length && <span className="muted">No labours yet</span>}
        </div>
        {canEdit && (
          <div className="inline">
            <input placeholder="Add labour name(s), comma separated" value={newLab} onChange={(e) => setNewLab(e.target.value)} />
            <button className="btn ghost" onClick={() => { onPatch((x) => { x.labours = uniq([...x.labours, ...splitList(newLab)]) }); setNewLab('') }}>Add</button>
          </div>
        )}
      </div>

      <div className="blk">
        <div className="blk-t">Materials used <span className="count">{p.materials.length}</span></div>
        <div className="chips-wrap">
          {p.materials.map((m) => (
            <span className="tag" key={m}>{m}{canEdit && <button onClick={() => onPatch((x) => { x.materials = x.materials.filter((y) => y !== m) })}>&times;</button>}</span>
          ))}
          {!p.materials.length && <span className="muted">No materials yet</span>}
        </div>
        {canEdit && (
          <div className="inline">
            <input placeholder="Add material(s), comma separated" value={newMat} onChange={(e) => setNewMat(e.target.value)} />
            <button className="btn ghost" onClick={() => { onPatch((x) => { x.materials = uniq([...x.materials, ...splitList(newMat)]) }); setNewMat('') }}>Add</button>
          </div>
        )}
      </div>

      {canEdit ? (
        <div className="blk">
          <div className="blk-t">Update details</div>
          <div className="form-grid">
            <label className="field"><span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select></label>
            <label className="field"><span>Deadline</span><input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label>
            <label className="field"><span>ETA</span><input type="date" value={form.eta} onChange={(e) => setForm({ ...form, eta: e.target.value })} /></label>
            <label className="field"><span>Progress %</span><input type="number" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} /></label>
            <label className="field"><span>Hours taken</span><input type="number" min="0" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} /></label>
          </div>
          <div className="inline">
            <button className="btn primary" onClick={save}>Save details</button>
            {saved && <span className="ok">Saved</span>}
          </div>
        </div>
      ) : (
        <div className="note">View only for your role.</div>
      )}
    </div>
  )
}

function CreateProject({ onClose, onCreated }) {
  const { update } = useStore()
  const [f, setF] = useState({ name: '', client: '', supervisor: '', deadline: '', eta: '', labours: '', materials: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.deadline) { setErr('Project name and deadline are required.'); return }
    const id = uid('p')
    update((d) => {
      d.projects.push({
        id, name: f.name.trim(), client: f.client.trim() || '-', supervisor: f.supervisor.trim() || '-',
        status: 'Planning', deadline: f.deadline, eta: f.eta || f.deadline, hours: 0, progress: 0,
        labours: uniq(splitList(f.labours)), materials: uniq(splitList(f.materials)),
      })
      return d
    })
    onCreated(id)
  }

  return (
    <Modal title="Create project" onClose={onClose}>
      <form onSubmit={submit} className="form-grid">
        <label className="field"><span>Project name *</span><input value={f.name} onChange={set('name')} required /></label>
        <label className="field"><span>Client</span><input value={f.client} onChange={set('client')} /></label>
        <label className="field"><span>Supervisor</span><input value={f.supervisor} onChange={set('supervisor')} /></label>
        <label className="field"><span>Deadline *</span><input type="date" value={f.deadline} onChange={set('deadline')} required /></label>
        <label className="field"><span>ETA</span><input type="date" value={f.eta} onChange={set('eta')} /></label>
        <label className="field full"><span>Labours (names, comma separated)</span><input value={f.labours} onChange={set('labours')} placeholder="Arun, Vijay, Meena" /></label>
        <label className="field full"><span>Materials (comma separated)</span><input value={f.materials} onChange={set('materials')} placeholder="Cement, Steel" /></label>
        {err && <div className="error full">{err}</div>}
        <div className="full modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">Create project</button>
        </div>
      </form>
    </Modal>
  )
}
