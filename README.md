# Project & Labour Dashboard

React (Vite) dashboard for projects, labours, materials, amount releases, salary, payment follow-ups and joiners/leavers. Roles: Supervisor, Admin, Super Admin.

Live: https://kejit80888752.github.io/project-labour-dashboard/

Demo accounts (password `demo123`): supervisor@demo.com, admin@demo.com, super@demo.com.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build      # outputs to docs/ for GitHub Pages
```

GitHub Pages is set to serve the `main` branch, `/docs` folder.

## Notes

- Demo only: the login checks demo accounts in `src/data.js`. Real sign-in needs a backend.
- Data is saved in the browser (localStorage). Clearing site data resets it to sample data.
- Excel downloads are CSV files, which Excel opens directly.
- Profit / loss is shown as "Pending" until a project process is defined.
- Sharing payment sheets with people is manual (download or copy message).
