# Amma's Pantry 🥬

A simple household inventory application to help Amma track groceries, vegetables, cosmetics and other household items.

The first milestone is a **frontend MVP** built with Vue 3, TypeScript, Vite and Pinia. It uses browser local storage for development, so you can try the app without setting up a database or paying for hosting.

> Important: This starter version stores data in the browser on the device where it is used. It does not yet sync between phones or tablets. Cloudflare Workers + D1 integration is planned for the next milestone.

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
| Browser localStorage | Temporary local persistence for the frontend MVP |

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
├── backend/               # Reserved for Cloudflare Worker + D1
├── docs/                  # Product and technical documentation
└── README.md
```

## 7. How the frontend currently saves data

For this first milestone, the app uses `localStorage` through the service layer.

- Purchases are saved in the browser.
- Usage updates reduce the available quantity.
- Shopping-list changes are saved in the browser.
- Refreshing the page should retain the data on that browser.

This is a development approach, not the final cloud architecture. Clearing browser data can remove local records. Do not use this version as the only copy of important household records.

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

The frontend is designed to be deployed as a static website.

1. Create a GitHub repository named `amma-pantry`.
2. Push this project to GitHub.
3. In the repository settings, open **Pages** and select **GitHub Actions** as the build and deployment source.
4. The workflow is already included at `.github/workflows/deploy.yml`. Push to the `main` branch to trigger deployment.

The router uses hash history so deep links work on static hosting.

If the repository URL is `https://YOUR_USERNAME.github.io/amma-pantry/`, set the Vite base path to `/amma-pantry/` in `frontend/vite.config.ts` (already configured for this repository name).

### Cloud backend (next milestone)

The planned architecture is:

```text
Mobile / Tablet
      |
      v
GitHub Pages (Vue PWA)
      |
      v
Cloudflare Worker (REST API)
      |
      v
Cloudflare D1 (SQLite database)
```

The API base URL will be configured through `VITE_API_BASE_URL`. Until a Worker is deployed, the app uses local browser storage.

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

### Data disappeared

The first version stores data in browser local storage. Check that you are using the same browser and origin. Browser data clearing or using a different device will result in a different local inventory.

## 13. Next milestones

- [x] Frontend project foundation
- [x] Local sample inventory and interactions
- [x] Purchase batches and FIFO usage
- [x] Shopping list and history
- [ ] Cloudflare Worker REST API
- [ ] Cloudflare D1 schema and migrations
- [ ] PIN-based access
- [ ] Cloud sync and offline change queue
- [ ] Scheduled reminders / push notifications
- [ ] Multi-household support

## 14. Contributing / development style

Keep components small and focused. Put shared data types in `src/types`, state in `src/stores`, and data access in `src/services`. Avoid putting database or API calls directly inside page components.

Have fun building a less-wasteful home! 🌱
