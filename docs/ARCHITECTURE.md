# Architecture

## Current application architecture

```text
Browser / PWA
     |
     +---- Vue 3 + TypeScript + Pinia
     |          |
     |          +---- Inventory service ----> Cloudflare Worker API ----> D1
     |          |
     |          +---- Shopping store --------> Browser localStorage (this device only)
     |
     +---- GitHub Pages static hosting
```

GitHub Pages hosts only the frontend. `VITE_API_BASE_URL` is compiled into the frontend build and must point to the deployed HTTPS Worker origin. It is public configuration, not a secret.

## Data boundaries

- Inventory, purchases, usage, discard records and history use the Worker API and D1.
- The shopping list remains in localStorage; it is not shared across browsers or devices.
- Offline writes are not supported. The service worker may cache same-origin app assets, but must not cache API responses.
- PIN hashes and setup secrets belong in Worker secrets, never in the frontend or GitHub Pages build.
