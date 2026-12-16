# Project & Labour Dashboard

Static dashboard (HTML, CSS, JavaScript, no build step) for projects, labours, materials, amount releases, salary, payment follow-ups and joiners/leavers.

## Roles

| Module | Supervisor | Admin | Super Admin |
|---|:-:|:-:|:-:|
| Dashboard (project-wise report, status overview) | yes | yes | yes |
| Projects (view, set status, deadline/ETA, add labours and materials) | yes | view only | yes |
| Create project | yes | - | yes |
| Labours, Materials | yes | yes | yes |
| Amount releases (approve / reject, new request) | - | yes | yes |
| Salary calculation (days x daily rate), release | - | add entries | add, release |
| Payment follow-ups (status, Excel/CSV download) | - | - | yes |
| Joiners, leavers, relieving (add, remove, download) | - | - | yes |

Use the role picker in the sidebar to switch roles.

## Notes

- **Demo only.** The role picker is not a login. Real sign-in needs a backend.
- **Data** is stored in the browser (`localStorage`) and starts from sample data. Clearing site data resets it.
- **Excel** downloads are CSV files, which Excel opens directly.
- **Profit / loss** is shown as "Pending", since there is no standard project process yet.
- **Sharing** payment sheets with people is manual: download and send.

## Run locally

Open `index.html` in a browser. No install needed.

## Deploy

Hosted with GitHub Pages from the `main` branch root.
