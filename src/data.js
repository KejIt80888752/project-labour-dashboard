// Sample data for the demo. Replace with the real source when the client shares it.
export const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed']

// Login accounts (demo). Passwords are for the demo only.
export const USERS = [
  { id: 'u1', name: 'Arjun Mehta', email: 'super@demo.com', password: 'demo123', role: 'super', designation: 'Owner / Super Admin', active: true },
  { id: 'u2', name: 'Priya Subramanian', email: 'admin@demo.com', password: 'demo123', role: 'admin', designation: 'Accounts Admin', active: true },
  { id: 'u3', name: 'Ravi Kumar', email: 'supervisor@demo.com', password: 'demo123', role: 'supervisor', designation: 'Site Supervisor', active: true },
  { id: 'u4', name: 'Senthil Vel', email: 'senthil@demo.com', password: 'demo123', role: 'supervisor', designation: 'Site Supervisor', active: true },
  { id: 'u5', name: 'Karthik Raja', email: 'karthik@demo.com', password: 'demo123', role: 'supervisor', designation: 'Site Supervisor', active: true },
]

export const ROLE_LABEL = { supervisor: 'Supervisor', admin: 'Admin', super: 'Super Admin' }

export const SAMPLE = {
  users: USERS,
  projects: [
    { id: 'p1', name: 'Website Revamp', client: 'Acme Retail', supervisor: 'Ravi', status: 'In Progress', deadline: '2027-01-15', eta: '2027-01-10', hours: 240, progress: 60, labours: ['Arun', 'Vijay', 'Meena', 'Kumar', 'Priya', 'Suresh'], materials: ['Cement', 'Steel'] },
    { id: 'p2', name: 'Warehouse Build', client: 'Bluewave Logistics', supervisor: 'Senthil', status: 'Planning', deadline: '2027-03-01', eta: '2027-02-20', hours: 0, progress: 10, labours: ['Senthil', 'Ganesh', 'Lakshmi', 'Raja', 'Divya', 'Mohan'], materials: ['Bricks', 'Sand', 'Cement'] },
    { id: 'p3', name: 'Office Interiors', client: 'Greenline Pvt Ltd', supervisor: 'Ravi', status: 'Completed', deadline: '2026-12-10', eta: '2026-12-08', hours: 310, progress: 100, labours: ['Deepa', 'Kiran', 'Naveen', 'Usha'], materials: ['Plywood', 'Paint'] },
    { id: 'p4', name: 'Solar Install', client: 'SunPeak Energy', supervisor: 'Karthik', status: 'On Hold', deadline: '2027-02-01', eta: '2027-02-15', hours: 96, progress: 35, labours: ['Karthik', 'Yuvan', 'Pradeep', 'Lokesh', 'Sudha'], materials: ['Panels', 'Cables'] },
    { id: 'p5', name: 'Cold Storage Shed', client: 'Frostline Foods', supervisor: 'Senthil', status: 'In Progress', deadline: '2027-04-05', eta: '2027-03-28', hours: 120, progress: 45, labours: ['Mugilan', 'Ashok', 'Revathi', 'Gopi'], materials: ['Steel', 'Insulation'] },
    { id: 'p6', name: 'Clinic Renovation', client: 'CareFirst Clinic', supervisor: 'Ravi', status: 'Planning', deadline: '2027-02-10', eta: '2027-02-05', hours: 0, progress: 5, labours: ['Jaya', 'Sathish', 'Mala'], materials: ['Tiles', 'Paint'] },
  ],
  releases: [
    { id: 'r1', project: 'Website Revamp', request: 'Week 2 labour wages', amount: 185000, approval: 'Approved', date: '2026-12-05' },
    { id: 'r2', project: 'Solar Install', request: 'Panel purchase advance', amount: 420000, approval: 'Pending', date: '2026-12-12' },
    { id: 'r3', project: 'Cold Storage Shed', request: 'Steel material', amount: 96500, approval: 'Pending', date: '2026-12-14' },
  ],
  salary: [
    { id: 's1', labour: 'Arun', project: 'Website Revamp', days: 12, rate: 900, status: 'Pending' },
    { id: 's2', labour: 'Ashok', project: 'Cold Storage Shed', days: 8, rate: 850, status: 'Released' },
  ],
  followups: [
    { id: 'f1', person: 'Arun', project: 'Website Revamp', due: '2026-12-20', amount: 10800, status: 'Due' },
    { id: 'f2', person: 'Mohan', project: 'Warehouse Build', due: '2026-12-22', amount: 7200, status: 'Scheduled' },
    { id: 'f3', person: 'Sudha', project: 'Solar Install', due: '2026-12-10', amount: 6400, status: 'Overdue' },
  ],
  staff: [
    { id: 'st1', kind: 'Joiner', name: 'Hari', date: '2026-12-01' },
    { id: 'st2', kind: 'Leaver', name: 'Ashok', date: '2026-12-15' },
    { id: 'st3', kind: 'Relieving', name: 'Usha', date: '2026-12-12' },
  ],
}

// Which roles can open which module
export const MODULES = [
  { id: 'dashboard', label: 'Dashboard', group: 'Overview', icon: 'grid', roles: ['supervisor', 'admin', 'super'] },
  { id: 'projects', label: 'Projects', group: 'Projects', icon: 'folder', roles: ['supervisor', 'admin', 'super'] },
  { id: 'labours', label: 'Labours', group: 'Projects', icon: 'users', roles: ['supervisor', 'admin', 'super'] },
  { id: 'materials', label: 'Materials', group: 'Projects', icon: 'box', roles: ['supervisor', 'admin', 'super'] },
  { id: 'releases', label: 'Amount releases', group: 'Finance', icon: 'wallet', roles: ['admin', 'super'] },
  { id: 'salary', label: 'Salary', group: 'Finance', icon: 'calc', roles: ['admin', 'super'] },
  { id: 'payments', label: 'Payment follow-ups', group: 'Admin', icon: 'rupee', roles: ['super'] },
  { id: 'staff', label: 'Joiners & leavers', group: 'Admin', icon: 'user', roles: ['super'] },
  { id: 'settings', label: 'Settings & logins', group: 'Admin', icon: 'gear', roles: ['super'] },
]
