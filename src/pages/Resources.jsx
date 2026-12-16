import { useMemo, useState } from 'react'
import { useStore } from '../store.jsx'
import { Badge, Card, Empty, PageHead } from '../components/ui.jsx'
import { downloadCsv } from '../lib.js'

// Labours and materials are read from projects; add or remove them on the Projects page.
export default function Resources({ mode }) {
  const { db, user } = useStore()
  const [q, setQ] = useState('')
  const isLab = mode === 'labours'

  const labourRows = useMemo(() => db.projects.flatMap((p) =>
    p.labours.map((l) => ({ name: l, project: p.name, client: p.client, status: p.status, deadline: p.deadline }))), [db.projects])

  const materialRows = useMemo(() => {
    const map = {}
    db.projects.forEach((p) => p.materials.forEach((m) => { (map[m] = map[m] || []).push(p.name) }))
    return Object.keys(map).sort().map((m) => ({ name: m, projects: map[m] }))
  }, [db.projects])

  const ql = q.toLowerCase()
  const rows = isLab
    ? labourRows.filter((r) => !ql || [r.name, r.project, r.client].join(' ').toLowerCase().includes(ql))
    : materialRows.filter((r) => !ql || [r.name, ...r.projects].join(' ').toLowerCase().includes(ql))

  const exportCsv = () => isLab
    ? downloadCsv('labours.csv', ['Name', 'Project', 'Client', 'Status', 'Deadline'], labourRows.map((r) => [r.name, r.project, r.client, r.status, r.deadline]))
    : downloadCsv('materials.csv', ['Material', 'Used in'], materialRows.map((r) => [r.name, r.projects.join('; ')]))

  return (
    <>
      <PageHead
        title={isLab ? 'Labours' : 'Materials'}
        sub={isLab ? 'Labours assigned to each project' : 'Materials used across projects'}
        action={user.role === 'super' && <button className="btn ghost" onClick={exportCsv}>Download Excel (CSV)</button>}
      />
      <Card action={<input className="search" placeholder={isLab ? 'Search labour or project' : 'Search material or project'} value={q} onChange={(e) => setQ(e.target.value)} />}>
        <div className="table-wrap">
          {isLab ? (
            <table className="tbl">
              <thead><tr><th>Name</th><th>Project</th><th>Client</th><th>Status</th><th>Deadline</th></tr></thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}><td className="strong">{r.name}</td><td>{r.project}</td><td>{r.client}</td><td><Badge status={r.status} /></td><td>{r.deadline}</td></tr>
                ))}
                {!rows.length && <tr><td colSpan={5}><Empty text="No labours found." /></td></tr>}
              </tbody>
            </table>
          ) : (
            <table className="tbl">
              <thead><tr><th>Material</th><th>Used in</th><th>Projects</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name}><td className="strong">{r.name}</td><td>{r.projects.join(', ')}</td><td>{r.projects.length}</td></tr>
                ))}
                {!rows.length && <tr><td colSpan={3}><Empty text="No materials found." /></td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </>
  )
}
