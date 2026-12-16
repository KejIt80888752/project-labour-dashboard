import { useMemo, useState } from 'react'
import { STATUSES } from '../data.js'
import { useStore } from '../store.jsx'
import { Badge, Card, Kpi, PageHead, Icon, Empty } from '../components/ui.jsx'
import { downloadCsv, uniq } from '../lib.js'

export default function Dashboard() {
  const { db, user } = useStore()
  const [q, setQ] = useState('')
  const projects = db.projects

  const stats = useMemo(() => {
    const labours = projects.reduce((a, p) => a + p.labours.length, 0)
    const mats = uniq(projects.flatMap((p) => p.materials)).length
    const by = (s) => projects.filter((p) => p.status === s).length
    return { labours, mats, inProgress: by('In Progress'), onHold: by('On Hold'), completed: by('Completed'), total: projects.length }
  }, [projects])

  const rows = projects.filter((p) =>
    !q || [p.name, p.client, p.supervisor].join(' ').toLowerCase().includes(q.toLowerCase()))

  const maxLabours = Math.max(1, ...projects.map((p) => p.labours.length))

  const exportCsv = () => downloadCsv('project-report.csv',
    ['Project', 'Client', 'Status', 'Labours', 'Materials', 'Hours', 'Deadline', 'ETA', 'Profit / Loss'],
    projects.map((p) => [p.name, p.client, p.status, p.labours.length, p.materials.join('; '), p.hours, p.deadline, p.eta, 'Pending']))

  return (
    <>
      <PageHead
        title={`Hello, ${user.name.split(' ')[0]}`}
        sub="Project-wise report: labours, materials, time, client and status"
        action={user.role === 'super' && <button className="btn ghost" onClick={exportCsv}><Icon name="download" size={16} /> Download Excel (CSV)</button>}
      />

      <div className="kpi-grid">
        <Kpi label="Total projects" value={stats.total} tone="blue" icon="folder" />
        <Kpi label="Labours assigned" value={stats.labours} tone="teal" icon="users" />
        <Kpi label="Materials (types)" value={stats.mats} tone="violet" icon="box" />
        <Kpi label="In progress" value={stats.inProgress} tone="amber" icon="calc" />
        <Kpi label="On hold" value={stats.onHold} tone="rose" icon="x" />
        <Kpi label="Completed" value={stats.completed} tone="green" icon="check" />
      </div>

      <div className="grid-2">
        <Card title="Projects by status">
          <div className="stack">
            {STATUSES.map((s) => {
              const n = projects.filter((p) => p.status === s).length
              const pct = projects.length ? (n / projects.length) * 100 : 0
              return (
                <div className="hbar" key={s}>
                  <div className="hbar-l"><Badge status={s} /></div>
                  <div className="track"><div className={`fill f-${s.toLowerCase().replace(/\s+/g, '-')}`} style={{ width: `${pct}%` }} /></div>
                  <div className="hbar-n">{n}</div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card title="Labours per project">
          <div className="stack">
            {projects.map((p) => (
              <div className="hbar" key={p.id}>
                <div className="hbar-l name">{p.name}</div>
                <div className="track"><div className="fill f-labour" style={{ width: `${(p.labours.length / maxLabours) * 100}%` }} /></div>
                <div className="hbar-n">{p.labours.length}</div>
              </div>
            ))}
            {!projects.length && <Empty text="No projects yet." />}
          </div>
        </Card>
      </div>

      <Card title="Project-wise report" action={
        <input className="search" placeholder="Search project, client, supervisor" value={q} onChange={(e) => setQ(e.target.value)} />
      }>
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Project</th><th>Client</th><th>Status</th><th>Labours</th><th>Materials</th><th>Hours</th><th>Deadline</th><th>Profit / Loss</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="strong">{p.name}</td>
                  <td>{p.client}</td>
                  <td><Badge status={p.status} /></td>
                  <td>{p.labours.length}</td>
                  <td>{p.materials.join(', ') || '-'}</td>
                  <td>{p.hours}</td>
                  <td>{p.deadline}</td>
                  <td><span className="pending">Pending</span></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8}><Empty text="No projects match." /></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="note">Profit / loss is pending: there is no standard project process yet.</div>
      </Card>
    </>
  )
}
