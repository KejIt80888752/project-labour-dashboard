(function () {
  'use strict';

  var KEY = 'pld.v1';
  var STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed'];
  var ROLE_NAMES = { supervisor: 'Supervisor', admin: 'Admin', super: 'Super Admin' };

  // Which role can open which module. "Super Admin" has access to everything.
  var MODULES = [
    { id: 'dashboard', label: 'Dashboard', group: 'Overview', roles: ['supervisor', 'admin', 'super'] },
    { id: 'projects', label: 'Projects', group: 'Projects', roles: ['supervisor', 'admin', 'super'] },
    { id: 'create', label: 'Create project', group: 'Projects', roles: ['supervisor', 'super'] },
    { id: 'labours', label: 'Labours', group: 'Projects', roles: ['supervisor', 'admin', 'super'] },
    { id: 'materials', label: 'Materials', group: 'Projects', roles: ['supervisor', 'admin', 'super'] },
    { id: 'accounts', label: 'Amount releases', group: 'Finance', roles: ['admin', 'super'] },
    { id: 'salary', label: 'Salary', group: 'Finance', roles: ['admin', 'super'] },
    { id: 'payments', label: 'Payment follow-ups', group: 'Admin', roles: ['super'] },
    { id: 'staff', label: 'Joiners & leavers', group: 'Admin', roles: ['super'] }
  ];

  var SAMPLE = {
    projects: [
      { id: 'p1', name: 'Website Revamp', client: 'Acme Retail', supervisor: 'Ravi', status: 'In Progress', deadline: '2027-01-15', eta: '2027-01-10', hours: 240, progress: 60, labours: ['Arun', 'Vijay', 'Meena', 'Kumar', 'Priya', 'Suresh'], materials: ['Cement', 'Steel'] },
      { id: 'p2', name: 'Warehouse Build', client: 'Bluewave Logistics', supervisor: 'Senthil', status: 'Planning', deadline: '2027-03-01', eta: '2027-02-20', hours: 0, progress: 10, labours: ['Senthil', 'Ganesh', 'Lakshmi', 'Raja', 'Divya', 'Mohan'], materials: ['Bricks', 'Sand', 'Cement'] },
      { id: 'p3', name: 'Office Interiors', client: 'Greenline Pvt Ltd', supervisor: 'Ravi', status: 'Completed', deadline: '2026-12-10', eta: '2026-12-08', hours: 310, progress: 100, labours: ['Deepa', 'Kiran', 'Naveen', 'Usha'], materials: ['Plywood', 'Paint'] },
      { id: 'p4', name: 'Solar Install', client: 'SunPeak Energy', supervisor: 'Karthik', status: 'On Hold', deadline: '2027-02-01', eta: '2027-02-15', hours: 96, progress: 35, labours: ['Karthik', 'Yuvan', 'Pradeep', 'Lokesh', 'Sudha'], materials: ['Panels', 'Cables'] },
      { id: 'p5', name: 'Cold Storage Shed', client: 'Frostline Foods', supervisor: 'Senthil', status: 'In Progress', deadline: '2027-04-05', eta: '2027-03-28', hours: 120, progress: 45, labours: ['Mugilan', 'Ashok', 'Revathi', 'Gopi'], materials: ['Steel', 'Insulation'] },
      { id: 'p6', name: 'Clinic Renovation', client: 'CareFirst Clinic', supervisor: 'Ravi', status: 'Planning', deadline: '2027-02-10', eta: '2027-02-05', hours: 0, progress: 5, labours: ['Jaya', 'Sathish', 'Mala'], materials: ['Tiles', 'Paint'] }
    ],
    releases: [
      { id: 'r1', project: 'Website Revamp', request: 'Week 2 labour wages', amount: 185000, approval: 'Approved' },
      { id: 'r2', project: 'Solar Install', request: 'Panel purchase advance', amount: 420000, approval: 'Pending' },
      { id: 'r3', project: 'Cold Storage Shed', request: 'Steel material', amount: 96500, approval: 'Pending' }
    ],
    salary: [
      { id: 's1', labour: 'Arun', project: 'Website Revamp', days: 12, rate: 900, status: 'Pending' },
      { id: 's2', labour: 'Ashok', project: 'Cold Storage Shed', days: 8, rate: 850, status: 'Released' }
    ],
    followups: [
      { id: 'f1', person: 'Arun', project: 'Website Revamp', due: '2026-12-20', amount: 10800, status: 'Due' },
      { id: 'f2', person: 'Mohan', project: 'Warehouse Build', due: '2026-12-22', amount: 7200, status: 'Scheduled' },
      { id: 'f3', person: 'Sudha', project: 'Solar Install', due: '2026-12-10', amount: 6400, status: 'Overdue' }
    ],
    staff: [
      { id: 'st1', kind: 'Joiner', name: 'Hari', date: '2026-12-01' },
      { id: 'st2', kind: 'Leaver', name: 'Ashok', date: '2026-12-15' },
      { id: 'st3', kind: 'Relieving', name: 'Usha', date: '2026-12-12' }
    ]
  };

  var db = load();
  var ui = { role: 'supervisor', selected: null, q: '', st: '' };

  // ---------- helpers ----------
  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function money(n) { return '₹ ' + Number(n || 0).toLocaleString('en-IN'); }
  function cls(s) { return String(s || '').toLowerCase().replace(/ /g, '-'); }
  function badge(s) { return '<span class="badge b-' + cls(s) + '">' + esc(s) + '</span>'; }
  function splitList(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function load() {
    try {
      var s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch (e) { /* storage blocked: fall back to sample */ }
    return JSON.parse(JSON.stringify(SAMPLE));
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* not saved, page still works */ }
  }

  function can(mod) {
    var m = MODULES.filter(function (x) { return x.id === mod; })[0];
    return !!m && m.roles.indexOf(ui.role) !== -1;
  }
  function canEditProjects() { return ui.role === 'supervisor' || ui.role === 'super'; }
  function projectById(id) { return db.projects.filter(function (p) { return p.id === id; })[0]; }
  function labourNames() { return uniq(db.projects.reduce(function (a, p) { return a.concat(p.labours); }, [])).sort(); }

  function csvDownload(filename, headers, rows) {
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var text = '﻿' + [headers].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\r\n');
    var blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ---------- views ----------
  var VIEWS = {};

  VIEWS.dashboard = function () {
    var labours = db.projects.reduce(function (a, p) { return a + p.labours.length; }, 0);
    var mats = uniq(db.projects.reduce(function (a, p) { return a.concat(p.materials); }, [])).length;
    var count = function (s) { return db.projects.filter(function (p) { return p.status === s; }).length; };
    var kpis = [
      ['Projects', db.projects.length],
      ['Labours assigned', labours],
      ['Materials used (types)', mats],
      ['In progress', count('In Progress')],
      ['On hold', count('On Hold')]
    ].map(function (k) { return '<div class="kpi"><div class="v">' + k[1] + '</div><div class="l">' + k[0] + '</div></div>'; }).join('');

    var report = db.projects.map(function (p) {
      return '<tr><td><strong>' + esc(p.name) + '</strong></td><td>' + esc(p.client) + '</td><td>' + badge(p.status) +
        '</td><td>' + p.labours.length + '</td><td>' + esc(p.materials.join(', ')) + '</td><td>' + p.hours +
        '</td><td>' + esc(p.deadline) + '</td><td class="pending">Pending</td></tr>';
    }).join('') || '<tr><td colspan="8" class="muted">No projects yet.</td></tr>';

    var bars = STATUSES.map(function (s) {
      var n = count(s);
      var pct = db.projects.length ? (n / db.projects.length * 100) : 0;
      return '<div class="bar"><span class="n">' + s + ' (' + n + ')</span><div class="track"><div class="fill" style="width:' + pct + '%"></div></div></div>';
    }).join('');

    return '<h1>Dashboard</h1><div class="sub">Project-wise report: labours, materials, time, client and status</div>' +
      '<div class="kpis">' + kpis + '</div>' +
      '<div class="card"><div class="toolbar"><h2 style="margin:0;flex:1">Project-wise report</h2>' +
      (ui.role === 'super' ? '<button class="ghost small" data-act="dlReport">Download Excel (CSV)</button>' : '') +
      '</div><table><thead><tr><th>Project</th><th>Client</th><th>Status</th><th>Labours</th><th>Materials</th><th>Hours</th><th>Deadline</th><th>Profit / Loss</th></tr></thead><tbody>' +
      report + '</tbody></table><div class="note">Profit / loss is pending: there is no standard project process yet.</div></div>' +
      '<div class="card"><h2>Status overview</h2>' + bars + '</div>';
  };

  VIEWS.projects = function () {
    var detail = projectDetail();
    return '<h1>Projects</h1><div class="sub">Click a project for labours, materials, deadline and ETA</div>' +
      '<div class="cols"><div class="card"><div class="toolbar">' +
      '<input id="q" type="search" placeholder="Search project, client or supervisor" value="' + esc(ui.q) + '">' +
      '<select id="st" data-chg="status"><option value="">All statuses</option>' +
      STATUSES.map(function (s) { return '<option' + (ui.st === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
      '</select></div><div id="plist"></div></div>' +
      '<div class="card" id="pdetail">' + detail + '</div></div>';
  };

  function projectListHtml() {
    var q = ui.q.toLowerCase();
    var rows = db.projects.filter(function (p) {
      return (!ui.st || p.status === ui.st) &&
        (!q || [p.name, p.client, p.supervisor].join(' ').toLowerCase().indexOf(q) !== -1);
    }).map(function (p) {
      return '<tr class="pick ' + (ui.selected === p.id ? 'sel' : '') + '" data-pick="' + esc(p.id) + '">' +
        '<td><strong>' + esc(p.name) + '</strong></td><td>' + esc(p.client) + '</td><td>' + badge(p.status) +
        '</td><td>' + p.labours.length + '</td><td>' + p.hours + '</td><td>' + esc(p.deadline) + '</td></tr>';
    }).join('');
    return '<table><thead><tr><th>Project</th><th>Client</th><th>Status</th><th>Labours</th><th>Hours</th><th>Deadline</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" class="muted">No projects match.</td></tr>') + '</tbody></table>';
  }

  function projectDetail() {
    var p = projectById(ui.selected);
    if (!p) return '<h2>Project details</h2><div class="muted">Select a project from the list.</div>';
    var edit = canEditProjects();
    var labourPills = p.labours.map(function (l) {
      return '<span class="pill">' + esc(l) + (edit ? ' <button data-act="rmLabour" data-name="' + esc(l) + '" title="Remove">&times;</button>' : '') + '</span>';
    }).join('') || '<span class="muted">None yet</span>';
    var matPills = p.materials.map(function (m) {
      return '<span class="pill">' + esc(m) + (edit ? ' <button data-act="rmMaterial" data-name="' + esc(m) + '" title="Remove">&times;</button>' : '') + '</span>';
    }).join('') || '<span class="muted">None yet</span>';

    var editBlock = '';
    if (edit) {
      editBlock = '<div class="formgrid" style="margin-top:12px">' +
        '<label>Status<select id="pStatus">' + STATUSES.map(function (s) { return '<option' + (p.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' +
        '<label>Deadline<input id="pDeadline" type="date" value="' + esc(p.deadline) + '"></label>' +
        '<label>ETA<input id="pEta" type="date" value="' + esc(p.eta) + '"></label>' +
        '<label>Progress %<input id="pProgress" type="number" min="0" max="100" value="' + p.progress + '"></label>' +
        '<label>Hours taken<input id="pHours" type="number" min="0" value="' + p.hours + '"></label>' +
        '<div class="full"><button data-act="saveProject">Save project details</button><span class="msg" id="pMsg"></span></div>' +
        '</div>' +
        '<div class="inline"><input id="newLabour" placeholder="Add labour name(s), comma separated"><button class="ghost small" data-act="addLabour">Add labour</button></div>' +
        '<div class="inline"><input id="newMaterial" placeholder="Add material(s), comma separated"><button class="ghost small" data-act="addMaterial">Add material</button></div>';
    }

    return '<h2>' + esc(p.name) + '</h2><div class="muted" style="margin-bottom:10px">' + esc(p.client) + ' &middot; Supervisor: ' + esc(p.supervisor) + '</div>' +
      '<div class="row"><span class="muted">Status</span>' + badge(p.status) + '</div>' +
      '<div class="row"><span class="muted">Deadline / ETA</span><span>' + esc(p.deadline) + ' / ' + esc(p.eta) + '</span></div>' +
      '<div class="row"><span class="muted">Time taken</span><span>' + p.hours + ' hrs</span></div>' +
      '<div class="row"><span class="muted">Progress</span><span>' + p.progress + '%</span></div>' +
      '<div class="track" style="margin:8px 0"><div class="fill" style="width:' + p.progress + '%"></div></div>' +
      '<div style="margin-top:10px"><span class="muted">Labours</span><div>' + labourPills + '</div></div>' +
      '<div style="margin-top:10px"><span class="muted">Materials used</span><div>' + matPills + '</div></div>' +
      editBlock +
      (edit ? '' : '<div class="note">View only for your role.</div>') +
      '<div class="note">Profit / loss: pending.</div>';
  }

  VIEWS.create = function () {
    return '<h1>Create project</h1><div class="sub">Supervisor creates a project with labours, materials, deadline and ETA</div>' +
      '<div class="card"><form data-form="create" class="formgrid">' +
      '<label>Project name *<input name="name" required></label>' +
      '<label>Client<input name="client"></label>' +
      '<label>Supervisor<input name="supervisor"></label>' +
      '<label>Deadline *<input name="deadline" type="date" required></label>' +
      '<label>ETA<input name="eta" type="date"></label>' +
      '<label class="full">Labours (names, comma separated)<input name="labours" placeholder="Arun, Vijay, Meena"></label>' +
      '<label class="full">Materials (comma separated)<input name="materials" placeholder="Cement, Steel"></label>' +
      '<div class="full"><button type="submit">Create project</button><span class="msg" id="createMsg"></span></div>' +
      '</form></div>';
  };

  VIEWS.labours = function () {
    var rows = [];
    db.projects.forEach(function (p) {
      p.labours.forEach(function (l) {
        rows.push('<tr><td>' + esc(l) + '</td><td>' + esc(p.name) + '</td><td>' + badge(p.status) + '</td><td>' + esc(p.deadline) + '</td></tr>');
      });
    });
    return '<h1>Labours</h1><div class="sub">Labours assigned to each project. Add or remove them from Projects.</div>' +
      '<div class="card"><table><thead><tr><th>Name</th><th>Project</th><th>Status</th><th>Deadline</th></tr></thead><tbody>' +
      (rows.join('') || '<tr><td colspan="4" class="muted">No labours yet.</td></tr>') + '</tbody></table></div>';
  };

  VIEWS.materials = function () {
    var map = {};
    db.projects.forEach(function (p) {
      p.materials.forEach(function (m) { (map[m] = map[m] || []).push(p.name); });
    });
    var rows = Object.keys(map).sort().map(function (m) {
      return '<tr><td>' + esc(m) + '</td><td>' + map[m].map(esc).join(', ') + '</td></tr>';
    }).join('');
    return '<h1>Materials</h1><div class="sub">Materials used across projects. Add or remove them from Projects.</div>' +
      '<div class="card"><table><thead><tr><th>Material</th><th>Used in</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="2" class="muted">No materials yet.</td></tr>') + '</tbody></table></div>';
  };

  VIEWS.accounts = function () {
    var rows = db.releases.map(function (r) {
      var act = r.approval === 'Pending'
        ? '<button class="small" data-act="approve" data-id="' + r.id + '">Approve</button> <button class="small danger" data-act="reject" data-id="' + r.id + '">Reject</button>'
        : '';
      return '<tr><td>' + esc(r.project) + '</td><td>' + esc(r.request) + '</td><td>' + money(r.amount) + '</td><td>' + badge(r.approval) + '</td><td>' + act + '</td></tr>';
    }).join('');
    var projOpts = db.projects.map(function (p) { return '<option>' + esc(p.name) + '</option>'; }).join('');
    return '<h1>Amount releases</h1><div class="sub">Admin approves amount releases for projects</div>' +
      '<div class="card"><h2>Release requests</h2><table><thead><tr><th>Project</th><th>Request</th><th>Amount</th><th>Approval</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5" class="muted">No requests.</td></tr>') + '</tbody></table></div>' +
      '<div class="card"><h2>New release request</h2><form data-form="release" class="formgrid">' +
      '<label>Project<select name="project">' + projOpts + '</select></label>' +
      '<label>Request<input name="request" required placeholder="e.g. Week 3 wages"></label>' +
      '<label>Amount (₹)<input name="amount" type="number" min="0" required></label>' +
      '<div><button type="submit">Add request</button></div></form></div>';
  };

  VIEWS.salary = function () {
    var total = db.salary.reduce(function (a, s) { return a + s.days * s.rate; }, 0);
    var rows = db.salary.map(function (s) {
      var amt = s.days * s.rate;
      var act = s.status === 'Pending' && ui.role === 'super'
        ? '<button class="small" data-act="releaseSalary" data-id="' + s.id + '">Release</button>' : '';
      return '<tr><td>' + esc(s.labour) + '</td><td>' + esc(s.project) + '</td><td>' + s.days + '</td><td>' + money(s.rate) +
        '</td><td>' + money(amt) + '</td><td>' + badge(s.status) + '</td><td>' + act + '</td></tr>';
    }).join('');
    var names = labourNames().map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('');
    return '<h1>Salary calculation</h1><div class="sub">Days worked x daily rate. Super Admin releases salary.</div>' +
      '<div class="card"><table><thead><tr><th>Labour</th><th>Project</th><th>Days</th><th>Daily rate</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="7" class="muted">No salary entries.</td></tr>') + '</tbody></table>' +
      '<div class="note">Total calculated: ' + money(total) + '</div></div>' +
      '<div class="card"><h2>Add salary entry</h2><form data-form="salary" class="formgrid">' +
      '<label>Labour<select name="labour">' + names + '</select></label>' +
      '<label>Project<select name="project">' + db.projects.map(function (p) { return '<option>' + esc(p.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Days worked<input name="days" type="number" min="0" required></label>' +
      '<label>Daily rate (₹)<input name="rate" type="number" min="0" required></label>' +
      '<div><button type="submit">Add entry</button></div></form></div>';
  };

  VIEWS.payments = function () {
    var rows = db.followups.map(function (f) {
      return '<tr><td>' + esc(f.person) + '</td><td>' + esc(f.project) + '</td><td>' + esc(f.due) + '</td><td>' + money(f.amount) +
        '</td><td><select data-chg="followStatus" data-id="' + f.id + '">' +
        ['Due', 'Scheduled', 'Overdue', 'Paid'].map(function (s) { return '<option' + (f.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') +
        '</select></td><td><button class="small ghost" data-act="dlFollow" data-id="' + f.id + '">Excel (CSV)</button></td></tr>';
    }).join('');
    var projOpts = db.projects.map(function (p) { return '<option>' + esc(p.name) + '</option>'; }).join('');
    return '<h1>Payment follow-ups</h1><div class="sub">Super Admin tracks payments and can download the sheet to share with each person</div>' +
      '<div class="card"><div class="toolbar"><h2 style="margin:0;flex:1">Follow-ups</h2><button class="small" data-act="dlFollowAll">Download all (Excel / CSV)</button></div>' +
      '<table><thead><tr><th>Person</th><th>Project</th><th>Due</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6" class="muted">No follow-ups.</td></tr>') + '</tbody></table>' +
      '<div class="note">Sharing is manual: download the sheet and send it to the person yourself.</div></div>' +
      '<div class="card"><h2>Add follow-up</h2><form data-form="followup" class="formgrid">' +
      '<label>Person<input name="person" required></label>' +
      '<label>Project<select name="project">' + projOpts + '</select></label>' +
      '<label>Due<input name="due" type="date" required></label>' +
      '<label>Amount (₹)<input name="amount" type="number" min="0" required></label>' +
      '<div><button type="submit">Add follow-up</button></div></form></div>';
  };

  VIEWS.staff = function () {
    var rows = db.staff.map(function (s) {
      return '<tr><td>' + esc(s.kind) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.date) +
        '</td><td><button class="small danger" data-act="delStaff" data-id="' + s.id + '">Remove</button></td></tr>';
    }).join('');
    return '<h1>Joiners, leavers &amp; relieving</h1><div class="sub">Super Admin records staff movements</div>' +
      '<div class="card"><div class="toolbar"><h2 style="margin:0;flex:1">Staff movements</h2><button class="small ghost" data-act="dlStaff">Download (Excel / CSV)</button></div>' +
      '<table><thead><tr><th>Type</th><th>Name</th><th>Date</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="4" class="muted">No entries.</td></tr>') + '</tbody></table></div>' +
      '<div class="card"><h2>Add entry</h2><form data-form="staff" class="formgrid">' +
      '<label>Type<select name="kind"><option>Joiner</option><option>Leaver</option><option>Relieving</option></select></label>' +
      '<label>Name<input name="name" required></label>' +
      '<label>Date<input name="date" type="date" required></label>' +
      '<div><button type="submit">Add</button></div></form></div>';
  };

  // ---------- nav & render ----------
  function currentView() {
    var h = (location.hash || '').replace('#', '');
    return can(h) ? h : 'dashboard';
  }

  function renderNav(view) {
    var html = '', lastGroup = '';
    MODULES.filter(function (m) { return m.roles.indexOf(ui.role) !== -1; }).forEach(function (m) {
      if (m.group !== lastGroup) { html += '<div class="grp">' + m.group + '</div>'; lastGroup = m.group; }
      html += '<a href="#' + m.id + '" class="' + (m.id === view ? 'on' : '') + '">' + m.label + '</a>';
    });
    $('#nav').innerHTML = html;
  }

  function render() {
    ui.role = $('#role').value;
    var view = currentView();
    renderNav(view);
    $('#main').innerHTML = VIEWS[view]();
    if (view === 'projects') $('#plist').innerHTML = projectListHtml();
  }

  // ---------- actions ----------
  function act(name, el) {
    var id = el.getAttribute('data-id');
    var pname = el.getAttribute('data-name');
    var p = projectById(ui.selected);

    if (name === 'saveProject' && p && canEditProjects()) {
      p.status = $('#pStatus').value;
      p.deadline = $('#pDeadline').value || p.deadline;
      p.eta = $('#pEta').value || p.eta;
      p.progress = Math.max(0, Math.min(100, Number($('#pProgress').value) || 0));
      p.hours = Math.max(0, Number($('#pHours').value) || 0);
      save();
      render();
      if ($('#pMsg')) $('#pMsg').textContent = 'Saved.';
      return;
    }
    if (name === 'addLabour' && p && canEditProjects()) {
      p.labours = uniq(p.labours.concat(splitList($('#newLabour').value)));
      save(); render(); return;
    }
    if (name === 'rmLabour' && p && canEditProjects()) {
      p.labours = p.labours.filter(function (x) { return x !== pname; });
      save(); render(); return;
    }
    if (name === 'addMaterial' && p && canEditProjects()) {
      p.materials = uniq(p.materials.concat(splitList($('#newMaterial').value)));
      save(); render(); return;
    }
    if (name === 'rmMaterial' && p && canEditProjects()) {
      p.materials = p.materials.filter(function (x) { return x !== pname; });
      save(); render(); return;
    }
    if ((name === 'approve' || name === 'reject') && can('accounts')) {
      var r = db.releases.filter(function (x) { return x.id === id; })[0];
      if (r) { r.approval = name === 'approve' ? 'Approved' : 'Rejected'; save(); render(); }
      return;
    }
    if (name === 'releaseSalary' && ui.role === 'super') {
      var s = db.salary.filter(function (x) { return x.id === id; })[0];
      if (s) { s.status = 'Released'; save(); render(); }
      return;
    }
    if (name === 'delStaff' && ui.role === 'super') {
      db.staff = db.staff.filter(function (x) { return x.id !== id; });
      save(); render(); return;
    }
    if (name === 'dlReport' && ui.role === 'super') {
      csvDownload('project-report.csv',
        ['Project', 'Client', 'Status', 'Labours', 'Materials', 'Hours', 'Deadline', 'ETA', 'Profit / Loss'],
        db.projects.map(function (p) {
          return [p.name, p.client, p.status, p.labours.length, p.materials.join('; '), p.hours, p.deadline, p.eta, 'Pending'];
        }));
      return;
    }
    if (name === 'dlFollow' && ui.role === 'super') {
      var f = db.followups.filter(function (x) { return x.id === id; })[0];
      if (f) csvDownload('followup-' + cls(f.person) + '.csv', ['Person', 'Project', 'Due', 'Amount', 'Status'],
        [[f.person, f.project, f.due, f.amount, f.status]]);
      return;
    }
    if (name === 'dlFollowAll' && ui.role === 'super') {
      csvDownload('payment-followups.csv', ['Person', 'Project', 'Due', 'Amount', 'Status'],
        db.followups.map(function (f) { return [f.person, f.project, f.due, f.amount, f.status]; }));
      return;
    }
    if (name === 'dlStaff' && ui.role === 'super') {
      csvDownload('staff-movements.csv', ['Type', 'Name', 'Date'],
        db.staff.map(function (s) { return [s.kind, s.name, s.date]; }));
      return;
    }
  }

  function submitForm(kind, form) {
    var f = new FormData(form);
    var get = function (k) { return String(f.get(k) || '').trim(); };

    if (kind === 'create' && canEditProjects()) {
      var name = get('name'), deadline = get('deadline');
      if (!name || !deadline) { $('#createMsg').textContent = 'Project name and deadline are required.'; return; }
      var np = {
        id: uid('p'), name: name, client: get('client') || '-', supervisor: get('supervisor') || '-',
        status: 'Planning', deadline: deadline, eta: get('eta') || deadline, hours: 0, progress: 0,
        labours: splitList(get('labours')), materials: splitList(get('materials'))
      };
      db.projects.push(np);
      save();
      ui.selected = np.id;
      location.hash = '#projects';
      render();
      return;
    }
    if (kind === 'release' && can('accounts')) {
      db.releases.push({ id: uid('r'), project: get('project'), request: get('request'), amount: Number(get('amount')) || 0, approval: 'Pending' });
      save(); render(); return;
    }
    if (kind === 'salary' && can('salary')) {
      var proj = get('project');
      db.salary.push({ id: uid('s'), labour: get('labour'), project: proj, days: Number(get('days')) || 0, rate: Number(get('rate')) || 0, status: 'Pending' });
      save(); render(); return;
    }
    if (kind === 'followup' && ui.role === 'super') {
      db.followups.push({ id: uid('f'), person: get('person'), project: get('project'), due: get('due'), amount: Number(get('amount')) || 0, status: 'Due' });
      save(); render(); return;
    }
    if (kind === 'staff' && ui.role === 'super') {
      db.staff.push({ id: uid('st'), kind: get('kind'), name: get('name'), date: get('date') });
      save(); render(); return;
    }
  }

  // ---------- events ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]');
    if (a) { act(a.getAttribute('data-act'), a); return; }
    var row = e.target.closest('[data-pick]');
    if (row) { ui.selected = row.getAttribute('data-pick'); render(); }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    submitForm(form.getAttribute('data-form'), form);
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-chg') === 'followStatus') {
      var f = db.followups.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
      if (f) { f.status = el.value; save(); render(); }
      return;
    }
    if (el.id === 'st') { ui.st = el.value; $('#plist').innerHTML = projectListHtml(); }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') {
      ui.q = e.target.value;
      $('#plist').innerHTML = projectListHtml();
    }
  });

  $('#role').addEventListener('change', function () {
    ui.role = $('#role').value;
    if (!can(currentView())) location.hash = '#dashboard';
    render();
  });
  window.addEventListener('hashchange', render);

  render();
})();
