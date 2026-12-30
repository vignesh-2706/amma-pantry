# Amma's Pantry API

The backend is a Cloudflare Worker API backed by Cloudflare D1. Run Wrangler commands from this directory.

## Local development

```bash
npm ci
npm run dev
```

The Worker runs locally at `http://127.0.0.1:8787`. Apply local D1 migrations with `npx wrangler d1 migrations apply amma-pantry-db --local` before testing database-backed routes.

## Production deployment checklist

1. Verify `database_id` in `wrangler.toml` identifies the intended production D1 database.
2. Inspect remote migrations with `npx wrangler d1 migrations list amma-pantry-db --remote`; apply pending migrations only after confirming the database using `npx wrangler d1 migrations apply amma-pantry-db --remote`.
3. Set `PANTRY_PIN_HASH` and `PANTRY_SETUP_SECRET` with `npx wrangler secret put`; never place their values in source or frontend configuration.
4. Deploy with `npm run deploy`.
5. Verify `/api/health`, initialize authentication once, and test login plus protected routes.

The Worker currently allows the local frontend origins and `https://vignesh-2706.github.io`. Keep the list restricted to exact origins. The frontend API origin is public configuration; PIN hashes and setup secrets are not.

Login uses a 4-digit PIN. The PIN hash belongs in the `PANTRY_PIN_HASH` Worker secret, not source code or D1 as plaintext. Five failed attempts trigger a 5-minute lockout. Generate a hash locally with `node .\generate-pin.mjs`, then update the Worker secret with `npx wrangler secret put PANTRY_PIN_HASH`.

The shopping-list UI still uses frontend local storage and does not have a D1 API yet.
