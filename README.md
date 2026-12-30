# Amma's Pantry 🥬

A household inventory application to help Amma track groceries, vegetables, cosmetics and other household items.

The app has a Vue 3, TypeScript, Vite and Pinia frontend and a Cloudflare Workers + D1 backend. The frontend uses the Worker API when `VITE_API_BASE_URL` is configured. The shopping list is currently saved in browser local storage and does not sync across devices.

> Production deployment is a separate step: verify the remote D1 database and migrations, configure Worker secrets, deploy the Worker, and set the GitHub Actions variable described below before deploying the Pages frontend.

## 1. What is included?

- Dashboard with inventory, low-stock and freshness summaries
- Inventory list with category filters and search
- Add-purchase form
- Quick usage updates
- Shopping list
- Purchase and usage history
- Settings page with CSV export
- Responsive, warm kitchen-inspired design
- Basic PWA manifest and service worker

## 2. Technology

| Technology | Why we use it |
|---|---|
| Vue 3 | Build reusable screens and components |
| TypeScript | Catch common coding mistakes |
| Vite | Run the development server and build the app |
| Pinia | Share inventory and shopping state between screens |
| Vue Router | Navigate between pages |
| Lucide Vue Next | Consistent icons |
| Cloudflare Workers + D1 | API and shared inventory data |
| Browser localStorage | Shopping-list persistence on the current device |

## 3. Requirements

Install these before starting:

1. **Node.js LTS** (Node 20.19+ or 22.12+ recommended for current Vite releases)
2. **npm** (included with Node.js)
3. **Git**
4. **Visual Studio Code** (recommended)

Check your installation:

```bash
node --version
npm --version
git --version
```

If `node` or `npm` is not recognised, install Node.js from https://nodejs.org/ and reopen your terminal.

## 4. Run the application locally

Open a terminal in the `amma-pantry` folder.

Set `VITE_API_BASE_URL=http://127.0.0.1:8787` in `frontend/.env.local` (start from `frontend/.env.example`). In a second terminal, start the Worker from `backend/` with `npm ci` and `npm run dev`.

```bash
cd frontend
npm install
npm run dev
```

Vite will show a local URL, usually:

```text
http://localhost:5173
```

Open that URL in Chrome.

To stop the development server, press `Ctrl + C` in the terminal.

## 5. Useful commands

Run these commands from the `frontend` folder:

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local development server |
| `npm run build` | Checks TypeScript and creates a production build |
| `npm run preview` | Serves the production build locally |
| `npm run type-check` | Checks TypeScript types |

Before pushing code, run:

```bash
npm run build
```

The generated website is placed in `frontend/dist/`.

## 6. Project structure

```text
amma-pantry/
├── frontend/              # Vue application
│   ├── public/            # Static files, PWA manifest and service worker
│   └── src/
│       ├── assets/styles/ # Theme, global and responsive CSS
│       ├── components/    # Reusable UI components
│       ├── views/         # Full application pages
│       ├── stores/        # Pinia state management
│       ├── services/      # Data access layer
│       ├── router/        # Page routes
│       └── types/         # TypeScript data types
├── backend/               # Cloudflare Worker API, D1 migrations and auth
├── docs/                  # Product and technical documentation
└── README.md
```

## 7. How the app saves data

Inventory, purchases, usage, discard records and history use the Worker API configured by `VITE_API_BASE_URL`. The shopping list still uses browser `localStorage`.

- Configure `VITE_API_BASE_URL` in `frontend/.env.local` for local development.
- Do not put PINs, hashes, setup secrets or Cloudflare credentials in frontend environment variables.
- Shopping-list records are browser- and device-specific until shopping-list API support is implemented.

Do not treat browser-local shopping data as a backup. Clearing browser data can remove those records.

## 8. How to add a purchase

1. Open **Add purchase** from the navigation.
2. Select an existing item or type a new item name.
3. Choose its category.
4. Enter quantity and unit.
5. Set the purchase date.
6. Optionally set an actual expiry date.
7. For fresh produce, choose a freshness estimate.
8. Save the purchase.

Each purchase creates a separate batch. Buying tomatoes again does not reset the purchase date of the older tomatoes.

## 9. How usage works

1. Open **Inventory**.
2. Press **Use** on an item.
3. Enter the amount consumed.
4. Save.

The app consumes the oldest available batch first (FIFO: First In, First Out). The transaction is recorded in History.

## 10. Deployment plan

### GitHub Pages

The frontend is deployed as a static website using `.github/workflows/deploy.yml`.

1. Deploy and verify the Cloudflare Worker and its remote D1 database first.
2. In GitHub, open **Settings → Secrets and variables → Actions → Variables**.
3. Add a repository variable named `VITE_API_BASE_URL` with the deployed HTTPS Worker origin, without a trailing slash. This URL is public and is not a secret.
4. In repository **Settings → Pages**, choose **GitHub Actions** as the source.
5. Push the reviewed release to `main` or run the workflow manually. The workflow fails before building if the API URL is missing or not HTTPS.
6. Confirm the GitHub Actions deployment succeeds, then test login, inventory, purchase, usage, discard, history and logout on the deployed site.

The router uses hash history, and Vite uses `/amma-pantry/` as the GitHub Pages base path.

Do not deploy the frontend with a localhost API URL. A GitHub Pages site is public even if the repository is private.

### Cloudflare Worker + D1

The backend deployment configuration is in `backend/wrangler.toml`. Before a remote deployment:

1. Verify the configured D1 database ID and remote migration status before applying migrations.
2. From `backend/`, review `npx wrangler d1 migrations list amma-pantry-db --remote`, then apply pending migrations to the intended database with `npx wrangler d1 migrations apply amma-pantry-db --remote`.
3. Set `PANTRY_PIN_HASH` and `PANTRY_SETUP_SECRET` as Worker secrets with Wrangler; never commit them.
4. Deploy the Worker and confirm `/api/health`.
5. Initialize authentication once, then verify PIN login, protected requests and logout.
6. Keep the Worker CORS allow-list limited to the exact production site origin.

## 11. Important product rules

- Packaged goods use the actual expiry date entered by Amma.
- Vegetables use an estimated freshness period, not a guaranteed expiry date.
- Purchases create separate batches.
- Usage and wastage are separate transaction types.
- Stock cannot become negative.
- Low-stock thresholds can be configured per item.
- The displayed freshness is based on the oldest available batch.

## 12. Troubleshooting

### `npm` is not recognised

Install Node.js LTS and restart VS Code / the terminal.

### Port 5173 is already in use

Vite normally offers another port. Use the URL printed in the terminal.

### Changes are not visible

Save the file, wait for Vite to reload, and refresh the browser. If needed, stop and restart `npm run dev`.

### Inventory does not load after deployment

Confirm the GitHub Actions repository variable `VITE_API_BASE_URL` is set to the deployed HTTPS Worker origin and that the Worker allows `https://vignesh-2706.github.io` in CORS.

### Shopping-list data differs between devices

The shopping list is currently stored locally in each browser. It is not synced to D1.

## 13. Next milestones

- [x] Frontend project foundation
- [x] Local sample inventory and interactions
- [x] Purchase batches and FIFO usage
- [x] Shopping list and history
- [x] Cloudflare Worker REST API
- [x] Cloudflare D1 schema and migrations
- [x] PIN-based access
- [ ] Production Worker and GitHub Pages release verification
- [ ] Shopping-list API and cross-device sync
- [ ] Cloud sync and offline change queue
- [ ] Scheduled reminders / push notifications
- [ ] Multi-household support

## 14. Contributing / development style

Keep components small and focused. Put shared data types in `src/types`, state in `src/stores`, and data access in `src/services`. Avoid putting database or API calls directly inside page components.

Have fun building a less-wasteful home! 🌱
