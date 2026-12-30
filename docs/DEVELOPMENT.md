# Development Notes

## Start
```bash
cd frontend
npm install
npm run dev
```

## Build
```bash
npm run type-check
npm run build
```

## Data storage
Inventory and transaction data use the Worker API. For local development, set `VITE_API_BASE_URL=http://127.0.0.1:8787` in `frontend/.env.local` and run the Worker from `backend/`. Shopping-list data is currently stored in browser localStorage on that device.

Never put PINs, PIN hashes, setup secrets or Cloudflare credentials in frontend environment files.

## Production deployment
Deploy and verify the Worker and remote D1 database first. Then set the GitHub repository Actions variable `VITE_API_BASE_URL` to the deployed HTTPS Worker origin (without a trailing slash) and enable GitHub Pages with GitHub Actions as its source. See the root README and `backend/README.md` for the release checklist.

## Test scenarios
1. Add an item not already in inventory.
2. Add another batch for an existing item.
3. Use a quantity smaller than available stock.
4. Try to use more than available stock (the app should reject it).
5. Mark some quantity as discarded.
6. Add and complete a shopping-list item.
7. Refresh the browser and check local data persistence.
8. Export the stock summary to CSV.
