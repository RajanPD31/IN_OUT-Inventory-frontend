# Material Management System — Frontend

React 19 + Vite + Tailwind CSS v4 dashboard for the Material IN / OUT register.

## Roles

| Role | How to get in | Can do |
|---|---|---|
| Viewer | "Continue as viewer" on `/login`, no password | View, search, filter, sort, paginate, export to Excel (.xlsx) |
| Admin | `/admin/login` with the backend's `ADMIN_USERNAME` / password | Everything a viewer can, plus add, edit and delete records |

The admin session is the backend's HttpOnly cookie. The UI hides the write controls for viewers, but the backend is what enforces it: every write without a valid admin cookie gets a 401.

## Run

```bash
npm install
npm run dev        # http://localhost:5173, backend must run on :5000
```

In development, `/api` is proxied to `API_PROXY_TARGET` (default `http://localhost:5000`), so the browser sees a single origin. That origin matches the backend's `FRONTEND_ORIGIN=http://localhost:5173`.

## Production (Netlify + Render)

`netlify.toml` builds the app and forwards `/api/*` to the Render backend, so the browser only talks to the Netlify site and the admin cookie is first-party. It also sends every other path to `index.html` so routes like `/login` work on refresh.

- Netlify: no environment variables needed. The app always calls `/api` on its own origin (a `VITE_API_URL` variable is ignored), because a cross-site API would make the admin cookie cross-site and browsers would drop it.
- Render (backend): `NODE_ENV=production`, `FRONTEND_ORIGIN=https://<your-site>.netlify.app` (no trailing slash), `COOKIE_SAMESITE=lax`, a MongoDB Atlas `MONGODB_URI`.
- If the backend URL changes, update the `to =` line in `netlify.toml`.
- Render's free plan sleeps after inactivity; the first request can take up to a minute while it wakes.

## Structure

```
src/
  api/          axios client (cookies + X-Requested-With), auth and materials calls
  context/      AuthProvider: admin / viewer / guest session
  hooks/        useAuth, useMaterials (paged list), useStats (summary counts), useClock
  pages/        LoginPage (choose role), AdminLoginPage, DashboardPage
  components/   TopNav (brand, stat chips, clock, user menu), Toolbar, FilterPopover,
                MaterialTable, Pagination, RecordModal (add/edit), ConfirmDialog (delete), Modal
  utils/        date/qty formatting, client validation, Excel (.xlsx) export
```

## Credits

App icon (`public/inventory.png`): [Inventory icons created by Magnific - Flaticon](https://www.flaticon.com/free-icons/inventory), used under the Flaticon free licence, which requires this attribution.
