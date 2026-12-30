# Backend (planned)

The backend will be implemented in the next milestone using Cloudflare Workers and Cloudflare D1.

Planned responsibilities:

- Validate requests and quantities.
- Enforce single-household access.
- Create purchase batches.
- Record usage and wastage transactions.
- Calculate stock and alert data.
- Store records in D1.

Do not put Cloudflare API tokens, database credentials or PIN secrets in the frontend.

The frontend currently uses browser localStorage through `frontend/src/services/inventoryService.ts`.
