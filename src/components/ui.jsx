import { statusKey } from '../lib.js'

const PATHS = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  users: 'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0',
  box: 'M3 7l9-4 9 4-9 4-9-4zm0 0v10l9 4 9-4V7m-9 4v10',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zm13 6h.01',
  calc: 'M6 3h12v18H6zM9 7h6M9 11h2m2 0h2M9 15h2m2 0h2',
  rupee: 'M6 4h12M6 9h12M9 4c4 0 6 2 6 5s-2 5-6 5l7 6',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16l-4.3-4.3',
  download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12l5 5L20 7',
  x: 'M6 6l12 12M18 6L6 18',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8-3l-2 .5a6 6 0 0 1-.6 1.4l1.2 1.7-2.1 2.1-1.7-1.2a6 6 0 0 1-1.4.6L14 20h-4l-.5-2a6 6 0 0 1-1.4-.6l-1.7 1.2-2.1-2.1 1.2-1.7a6 6 0 0 1-.6-1.4L3 12l2-.5a6 6 0 0 1 .6-1.4L4.4 8.4 6.5 6.3l1.7 1.2a6 6 0 0 1 1.4-.6L10 4h4l.5 2a6 6 0 0 1 1.4.6l1.7-1.2 2.1 2.1-1.2 1.7a6 6 0 0 1 .6 1.4z',
}

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] || PATHS.grid} />
    </svg>
  )
}

export function Badge({ status }) {
  return <span className={`badge b-${statusKey(status)}`}>{status}</span>
}

export function Kpi({ label, value, tone = 'blue', icon }) {
  return (
    <div className={`kpi tone-${tone}`}>
      <div className="kpi-ico"><Icon name={icon} size={20} /></div>
      <div>
        <div className="kpi-v">{value}</div>
        <div className="kpi-l">{label}</div>
      </div>
    </div>
  )
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-h">
          {title && <h2>{title}</h2>}
          {action && <div className="card-a">{action}</div>}
        </header>
      )}
      {children}
    </section>
  )
}

export function Empty({ text }) {
  return <div className="empty">{text}</div>
}

export function PageHead({ title, sub, action }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
