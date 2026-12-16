import { MODULES, ROLE_LABEL } from '../data.js'
import { useStore } from '../store.jsx'
import { Icon } from './ui.jsx'

export default function Layout({ view, children }) {
  const { user, setUser } = useStore()
  const allowed = MODULES.filter((m) => m.roles.includes(user.role))
  const groups = [...new Set(allowed.map((m) => m.group))]
  const current = allowed.find((m) => m.id === view)
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('')

  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <div className="logo">PL</div>
          <div>
            <div className="brand-t">Project &amp; Labour</div>
            <div className="brand-s">Dashboard</div>
          </div>
        </div>

        <nav className="nav">
          {groups.map((g) => (
            <div key={g}>
              <div className="grp">{g}</div>
              {allowed.filter((m) => m.group === g).map((m) => (
                <a key={m.id} href={`#${m.id}`} className={`nav-a ${m.id === view ? 'on' : ''}`}>
                  <Icon name={m.icon} />
                  <span>{m.label}</span>
                </a>
              ))}
            </div>
          ))}
        </nav>

        <div className="me">
          <div className="avatar">{initials}</div>
          <div className="me-t">
            <div className="me-n">{user.name}</div>
            <div className="me-r">{ROLE_LABEL[user.role]}</div>
          </div>
          <button className="icon-btn" title="Sign out" onClick={() => setUser(null)}>
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <div className="crumb">Workspace <span>/</span> <strong>{current?.label || 'Dashboard'}</strong></div>
          <div className="pill-role">{ROLE_LABEL[user.role]}</div>
        </header>
        <main className="page">{children}</main>
      </div>
    </div>
  )
}
