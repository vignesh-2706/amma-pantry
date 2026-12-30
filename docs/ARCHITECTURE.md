# Architecture

## Current frontend milestone

```text
Browser (mobile / tablet / desktop)
        |
        v
Vue 3 + TypeScript + Vite
        |
        +---- Pinia stores
        |
        +---- Inventory service
                    |
                    v
             Browser localStorage
```

## Planned cloud architecture

```text
Browser / PWA
     |
     v
GitHub Pages (static frontend)
     |
     v
Cloudflare Worker (REST API)
     |
     v
Cloudflare D1 (SQLite)
```

## Why localStorage first?
It lets us build and test the user experience without configuring cloud infrastructure. It is not the final storage solution: browser storage is device- and browser-specific and is not a backup.

## Planned API boundary
The frontend service layer will be switched to Worker API calls in a later milestone. UI components should not call the database directly.
