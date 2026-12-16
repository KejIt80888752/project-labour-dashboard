import { useEffect, useState } from 'react'
import { MODULES } from './data.js'
import { useStore } from './store.jsx'
import Login from './components/Login.jsx'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Projects from './pages/Projects.jsx'
import Resources from './pages/Resources.jsx'
import Accounts from './pages/Accounts.jsx'
import Payments from './pages/Payments.jsx'
import Staff from './pages/Staff.jsx'
import Settings from './pages/Settings.jsx'

const PAGES = {
  dashboard: Dashboard,
  projects: Projects,
  labours: () => <Resources mode="labours" />,
  materials: () => <Resources mode="materials" />,
  releases: () => <Accounts mode="releases" />,
  salary: () => <Accounts mode="salary" />,
  payments: Payments,
  staff: Staff,
  settings: Settings,
}

function readHash() {
  return (window.location.hash || '').replace('#', '') || 'dashboard'
}

export default function App() {
  const { user } = useStore()
  const [view, setView] = useState(readHash)

  useEffect(() => {
    const onHash = () => setView(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (!user) return <Login />

  const allowed = MODULES.some((m) => m.id === view && m.roles.includes(user.role))
  const current = allowed ? view : 'dashboard'
  const Page = PAGES[current]

  return (
    <Layout view={current}>
      <Page />
    </Layout>
  )
}
