# Amma's Pantry — Product Specification

## Goal
Reduce household grocery wastage by making it easy to track purchases, available quantities, usage, expiry/freshness and shopping needs.

## Primary user
Amma. English language. Single-user household deployment.

## MVP modules
1. Dashboard
2. Inventory and category filters
3. Add purchase / purchase batches
4. Quick usage and wastage updates
5. Expiry and freshness indicators
6. Shopping list
7. Transaction history
8. CSV export

## Important rules
- Each purchase creates a batch.
- Older batches are consumed first (FIFO).
- Packaged goods use actual expiry dates.
- Fresh produce uses an estimated freshness window.
- Freshness is an estimate, not a food-safety guarantee.
- Stock must never become negative.
- Wastage is recorded separately from consumption.

## Not in MVP
- Multi-household support
- Grocery marketplace integrations
- Voice input
- Barcode scanning
- Push notifications
- Cloud synchronization
