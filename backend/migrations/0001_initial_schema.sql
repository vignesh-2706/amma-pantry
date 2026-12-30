-- Migration number: 0001 	 2026-12-30T10:15:10.898Z

-- ==========================================
-- AMMA'S PANTRY - INITIAL DATABASE SCHEMA
-- ==========================================

-- 1. HOUSEHOLDS
CREATE TABLE IF NOT EXISTS households (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    icon TEXT
);

-- 3. INVENTORY ITEMS
CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    household_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    minimum_quantity REAL NOT NULL DEFAULT 0
        CHECK (minimum_quantity >= 0),
    storage_location TEXT,
    freshness_days INTEGER
        CHECK (freshness_days IS NULL OR freshness_days >= 0),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (household_id) REFERENCES households(id),
    FOREIGN KEY (category_id) REFERENCES categories(id),

    UNIQUE (household_id, name, category_id)
);

-- 4. PURCHASE BATCHES
-- Each purchase creates a separate batch.
CREATE TABLE IF NOT EXISTS purchase_batches (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    purchased_quantity REAL NOT NULL
        CHECK (purchased_quantity > 0),
    remaining_quantity REAL NOT NULL
        CHECK (
            remaining_quantity >= 0
            AND remaining_quantity <= purchased_quantity
        ),
    purchase_date TEXT NOT NULL,
    expiry_date TEXT,
    price REAL CHECK (price IS NULL OR price >= 0),
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (item_id) REFERENCES items(id)
);

-- 5. INVENTORY TRANSACTION HISTORY
CREATE TABLE IF NOT EXISTS inventory_transactions (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    batch_id TEXT,
    transaction_type TEXT NOT NULL
        CHECK (
            transaction_type IN (
                'PURCHASED',
                'CONSUMED',
                'DISCARDED',
                'ADJUSTED'
            )
        ),
    quantity REAL NOT NULL CHECK (quantity > 0),
    transaction_date TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (item_id) REFERENCES items(id),
    FOREIGN KEY (batch_id) REFERENCES purchase_batches(id)
);

-- 6. SHOPPING LIST
CREATE TABLE IF NOT EXISTS shopping_list (
    id TEXT PRIMARY KEY,
    household_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity REAL NOT NULL DEFAULT 1
        CHECK (quantity > 0),
    unit TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'PURCHASED')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (household_id) REFERENCES households(id)
);

-- 7. AUTHENTICATION SESSIONS
-- Store token hashes, never raw session tokens.
CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_items_household
ON items(household_id);

CREATE INDEX IF NOT EXISTS idx_items_category
ON items(category_id);

CREATE INDEX IF NOT EXISTS idx_batches_item_purchase
ON purchase_batches(item_id, purchase_date, created_at);

CREATE INDEX IF NOT EXISTS idx_transactions_item_date
ON inventory_transactions(item_id, transaction_date);

CREATE INDEX IF NOT EXISTS idx_shopping_household_status
ON shopping_list(household_id, status);

CREATE INDEX IF NOT EXISTS idx_sessions_expiry
ON sessions(expires_at);

-- ==========================================
-- INITIAL HOUSEHOLD AND CATEGORIES
-- ==========================================

INSERT OR IGNORE INTO households (id, name)
VALUES ('home-001', 'Amma Home');

INSERT OR IGNORE INTO categories (id, name, icon)
VALUES
('cat-001', 'Vegetables', 'carrot'),
('cat-002', 'Fruits', 'apple'),
('cat-003', 'Groceries', 'shopping-basket'),
('cat-004', 'Dairy', 'milk'),
('cat-005', 'Snacks', 'cookie'),
('cat-006', 'Cosmetics', 'sparkles'),
('cat-007', 'Cleaning', 'spray-can'),
('cat-008', 'Others', 'package');
