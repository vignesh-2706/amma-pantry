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
The first run seeds demonstration data into localStorage. The browser keeps the records on that device.

## Test scenarios
1. Add an item not already in inventory.
2. Add another batch for an existing item.
3. Use a quantity smaller than available stock.
4. Try to use more than available stock (the app should reject it).
5. Mark some quantity as discarded.
6. Add and complete a shopping-list item.
7. Refresh the browser and check local data persistence.
8. Export the stock summary to CSV.
