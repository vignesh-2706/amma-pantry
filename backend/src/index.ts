import { deductStock } from "./services/inventoryService";
import type { Env } from "./types";
import {
  initializeAuthentication,
  login,
  logout
} from "./auth/authService";
import {
  authenticateRequest,
  getBearerToken
} from "./auth/middleware";
interface CategoryRow {
  id: string;
  name: string;
  icon: string | null;
}

interface InventoryRow {
  id: string;
  name: string;
  unit: string;
  category_id: string;
  category_name: string;
  category_icon: string | null;
  minimum_quantity: number;
  storage_location: string | null;
  freshness_days: number | null;
  current_quantity: number;
  created_at: string;
  updated_at: string;
  batches: string;
}

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://vignesh-2706.github.io"
];

function jsonResponse(
  data: unknown,
  status = 200,
  origin: string | null = null
): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8"
  });

  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }

  headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );
  headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}

export default {
  async fetch(
    request: Request,
    env: Env
  ): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin":
            origin && ALLOWED_ORIGINS.includes(origin)
              ? origin
              : "http://localhost:5173",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers":
            "Content-Type, Authorization",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    try {
      // API health check
      if (
        url.pathname === "/api/health" &&
        request.method === "GET"
      ) {
        const result = await env.DB
          .prepare("SELECT 1 AS connected")
          .first<{ connected: number }>();

        return jsonResponse({
          status: "ok",
          application: "Amma's Pantry",
          database:
            result?.connected === 1
              ? "connected"
              : "error"
        }, 200, origin);
      }
            // POST /api/auth/setup
      // One-time authentication initialization
      if (
        url.pathname === "/api/auth/setup" &&
        request.method === "POST"
      ) {
        const body = await request.json() as {
          setup_secret?: string;
        };

        if (
          typeof body.setup_secret !== "string" ||
          !body.setup_secret
        ) {
          return jsonResponse({
            success: false,
            message: "Setup secret is required"
          }, 400, origin);
        }

        const result = await initializeAuthentication(
          env,
          body.setup_secret
        );

        return jsonResponse(result, result.success ? 200 : 403, origin);
      }

      // POST /api/auth/login
      if (
        url.pathname === "/api/auth/login" &&
        request.method === "POST"
      ) {
        const body = await request.json() as {
          pin?: string;
        };

        if (typeof body.pin !== "string") {
          return jsonResponse({
            success: false,
            message: "PIN is required"
          }, 400, origin);
        }

        // Cloudflare supplies this header for requests reaching the Worker.
        // Do not use a user-supplied X-Forwarded-For value.
        const clientKey =
          request.headers.get("CF-Connecting-IP") ?? "local-dev";

        const result = await login(env, body.pin, clientKey);

        if (!result.success) {
          return jsonResponse({
            success: false,
            message: result.message
          }, result.status, origin);
        }

        return jsonResponse({
          success: true,
          message: "Login successful",
          data: {
            token: result.token,
            expires_at: result.expiresAt
          }
        }, 200, origin);
      }

      // POST /api/auth/logout
      if (
        url.pathname === "/api/auth/logout" &&
        request.method === "POST"
      ) {
        const token = getBearerToken(request);

        if (token) {
          await logout(env, token);
        }

        return jsonResponse({
          success: true,
          message: "Logged out successfully"
        }, 200, origin);
      }
            // All household data routes below this point require a valid session.
      const authenticated = await authenticateRequest(request, env);

      if (!authenticated) {
        return jsonResponse({
          success: false,
          message: "Unauthorized. Please log in."
        }, 401, origin);
      }
      // GET /api/categories
      if (
        url.pathname === "/api/categories" &&
        request.method === "GET"
      ) {
        const result = await env.DB
          .prepare(`
            SELECT id, name, icon
            FROM categories
            ORDER BY name ASC
          `)
          .all<CategoryRow>();

        return jsonResponse({
          success: true,
          count: result.results.length,
          data: result.results
        }, 200, origin);
      }

      // GET /api/inventory
      // Optional query parameters:
      // ?search=tomato
      // ?category_id=cat-001
      // ?low_stock=true
      if (
        url.pathname === "/api/inventory" &&
        request.method === "GET"
      ) {
        const search = url.searchParams
          .get("search")
          ?.trim();

        const categoryId = url.searchParams
          .get("category_id")
          ?.trim();

        const lowStock = url.searchParams
          .get("low_stock");

        if (
          lowStock !== null &&
          lowStock !== "true" &&
          lowStock !== "false"
        ) {
          return jsonResponse({
            success: false,
            message: "low_stock must be true or false"
          }, 400, origin);
        }

        if (search && search.length > 100) {
          return jsonResponse({
            success: false,
            message: "Search must be 100 characters or fewer"
          }, 400, origin);
        }

        if (categoryId && categoryId.length > 100) {
          return jsonResponse({
            success: false,
            message: "Invalid category_id"
          }, 400, origin);
        }

        let query = `
          SELECT
            i.id,
            i.name,
            i.unit,
            i.category_id,
            c.name AS category_name,
            c.icon AS category_icon,
            i.minimum_quantity,
            i.storage_location,
            i.freshness_days,
COALESCE(SUM(pb.remaining_quantity), 0)
  AS current_quantity,

COALESCE((
  SELECT json_group_array(
    json_object(
      'id', batch.id,
      'item_id', batch.item_id,
      'purchased_quantity', batch.purchased_quantity,
      'remaining_quantity', batch.remaining_quantity,
      'purchase_date', batch.purchase_date,
      'expiry_date', batch.expiry_date,
      'price', batch.price,
      'notes', batch.notes
    )
  )
  FROM (
    SELECT *
    FROM purchase_batches
    WHERE item_id = i.id
    ORDER BY purchase_date ASC, created_at ASC
  ) AS batch
), '[]') AS batches,

i.created_at,
i.updated_at
          FROM items i
          INNER JOIN categories c
            ON c.id = i.category_id
          LEFT JOIN purchase_batches pb
            ON pb.item_id = i.id
          WHERE i.household_id = ?
        `;

        const bindings: (string | number)[] = [
          "home-001"
        ];

        if (search) {
          query += " AND i.name LIKE ?";
          bindings.push(`%${search}%`);
        }

        if (categoryId) {
          query += " AND i.category_id = ?";
          bindings.push(categoryId);
        }

        query += `
          GROUP BY i.id
        `;

        if (lowStock === "true") {
          query += `
            HAVING COALESCE(
              SUM(pb.remaining_quantity), 0
            ) <= i.minimum_quantity
          `;
        } else if (lowStock === "false") {
          query += `
            HAVING COALESCE(
              SUM(pb.remaining_quantity), 0
            ) > i.minimum_quantity
          `;
        }

        query += " ORDER BY i.name ASC";

        const result = await env.DB
          .prepare(query)
          .bind(...bindings)
          .all<InventoryRow>();

        return jsonResponse({
          success: true,
          count: result.results.length,
          data: result.results
        }, 200, origin);
      }
      // POST /api/items
if (
  url.pathname === "/api/items" &&
  request.method === "POST"
) {
  const body = await request.json() as {
    name?: string;
    category_id?: string;
    unit?: string;
    minimum_quantity?: number;
    storage_location?: string;
    freshness_days?: number | null;
  };

  const name = body.name?.trim();
  const unit = body.unit?.trim();

  if (!name || !unit || !body.category_id) {
    return jsonResponse({
      success: false,
      message: "Name, category_id and unit are required"
    }, 400, origin);
  }

  if (name.length > 100 || unit.length > 30) {
    return jsonResponse({
      success: false,
      message: "Invalid name or unit length"
    }, 400, origin);
  }

  const minimum = body.minimum_quantity ?? 0;

  if (!Number.isFinite(minimum) || minimum < 0) {
    return jsonResponse({
      success: false,
      message: "Minimum quantity must be non-negative"
    }, 400, origin);
  }

  if (
    body.freshness_days !== undefined &&
    body.freshness_days !== null &&
    (!Number.isInteger(body.freshness_days) ||
      body.freshness_days < 0)
  ) {
    return jsonResponse({
      success: false,
      message: "Invalid freshness_days"
    }, 400, origin);
  }

  const category = await env.DB.prepare(
    "SELECT id FROM categories WHERE id = ?"
  ).bind(body.category_id).first();

  if (!category) {
    return jsonResponse({
      success: false,
      message: "Category not found"
    }, 404, origin);
  }

  const id = crypto.randomUUID();

  try {
    await env.DB.prepare(`
      INSERT INTO items (
        id, household_id, category_id, name, unit,
        minimum_quantity, storage_location, freshness_days
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id,
      "home-001",
      body.category_id,
      name,
      unit,
      minimum,
      body.storage_location?.trim() || null,
      body.freshness_days ?? null
    ).run();
  } catch (error) {
    return jsonResponse({
      success: false,
      message: "Could not create item. It may already exist."
    }, 409, origin);
  }

  return jsonResponse({
    success: true,
    message: "Inventory item created",
    data: { id, name, unit, category_id: body.category_id }
  }, 201, origin);
}

// POST /api/purchases
if (
  url.pathname === "/api/purchases" &&
  request.method === "POST"
) {
  const body = await request.json() as {
    item_id?: string;
    quantity?: number;
    purchase_date?: string;
    expiry_date?: string | null;
    price?: number | null;
    notes?: string | null;
  };

  if (
    !body.item_id ||
    !Number.isFinite(body.quantity) ||
    (body.quantity ?? 0) <= 0 ||
    !body.purchase_date
  ) {
    return jsonResponse({
      success: false,
      message: "Valid item_id, quantity and purchase_date are required"
    }, 400, origin);
  }

  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const validDate = (value: string) =>
    datePattern.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`)
      .toISOString().slice(0, 10) === value;

  if (!validDate(body.purchase_date)) {
    return jsonResponse({
      success: false,
      message: "Invalid purchase_date"
    }, 400, origin);
  }

  if (
    body.expiry_date &&
    !validDate(body.expiry_date)
  ) {
    return jsonResponse({
      success: false,
      message: "Invalid expiry_date"
    }, 400, origin);
  }

  if (
    body.expiry_date &&
    body.expiry_date < body.purchase_date
  ) {
    return jsonResponse({
      success: false,
      message: "Expiry date cannot precede purchase date"
    }, 400, origin);
  }

  if (
    body.price !== undefined &&
    body.price !== null &&
    (!Number.isFinite(body.price) || body.price < 0)
  ) {
    return jsonResponse({
      success: false,
      message: "Price must be non-negative"
    }, 400, origin);
  }

  const item = await env.DB.prepare(`
    SELECT id FROM items
    WHERE id = ? AND household_id = ?
  `).bind(body.item_id, "home-001").first();

  if (!item) {
    return jsonResponse({
      success: false,
      message: "Inventory item not found"
    }, 404, origin);
  }

  const batchId = crypto.randomUUID();
  const transactionId = crypto.randomUUID();

  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO purchase_batches (
        id, item_id, purchased_quantity,
        remaining_quantity, purchase_date,
        expiry_date, price, notes
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      batchId,
      body.item_id,
      body.quantity,
      body.quantity,
      body.purchase_date,
      body.expiry_date ?? null,
      body.price ?? null,
      body.notes ?? null
    ),

    env.DB.prepare(`
      INSERT INTO inventory_transactions (
        id, item_id, batch_id, transaction_type,
        quantity, transaction_date, note
      )
      VALUES (?, ?, ?, 'PURCHASED', ?, ?, ?)
    `).bind(
      transactionId,
      body.item_id,
      batchId,
      body.quantity,
      body.purchase_date,
      body.notes ?? null
    )
  ]);

  return jsonResponse({
    success: true,
    message: "Purchase recorded",
    data: {
      batch_id: batchId,
      item_id: body.item_id,
      quantity: body.quantity,
      purchase_date: body.purchase_date
    }
  }, 201, origin);
}

// POST /api/usage
// POST /api/discard
if (
  (
    url.pathname === "/api/usage" ||
    url.pathname === "/api/discard"
  ) &&
  request.method === "POST"
) {
  const body = await request.json() as {
    item_id?: string;
    quantity?: number;
    note?: string | null;
  };

  const itemId = body.item_id?.trim();
  const quantity = body.quantity;

  if (
    !itemId ||
    itemId.length > 100 ||
    typeof quantity !== "number" ||
    !Number.isFinite(quantity) ||
    quantity <= 0 ||
    (body.note != null &&
      (typeof body.note !== "string" || body.note.length > 500))
  ) {
    return jsonResponse({
      success: false,
      message: "Valid item_id and positive quantity are required"
    }, 400, origin);
  }

  const item = await env.DB.prepare(`
    SELECT id
    FROM items
    WHERE id = ? AND household_id = ?
  `).bind(itemId, "home-001").first();

  if (!item) {
    return jsonResponse({
      success: false,
      message: "Inventory item not found"
    }, 404, origin);
  }

  const transactionType =
    url.pathname === "/api/usage"
      ? "CONSUMED"
      : "DISCARDED";

  const result = await deductStock(
    env,
    itemId,
    quantity,
    transactionType,
    body.note?.trim() || null
  );

  if (!result.success) {
    return jsonResponse({
      success: false,
      message: result.message
    }, 409, origin);
  }

  return jsonResponse({
    success: true,
    message:
      transactionType === "CONSUMED"
        ? "Consumption recorded"
        : "Discard recorded",
    data: result
  }, 201, origin);
}

// GET /api/history
// Supported filters:
// ?item_id=UUID
// ?type=PURCHASED
// ?type=CONSUMED
// ?type=DISCARDED
// ?limit=20
// ?offset=0

if (
  url.pathname === "/api/history" &&
  request.method === "GET"
) {
  const itemId = url.searchParams.get("item_id")?.trim();
  const type = url.searchParams.get("type")?.trim().toUpperCase();

  const rawLimit = url.searchParams.get("limit") ?? "20";
  const rawOffset = url.searchParams.get("offset") ?? "0";

  const limit = Number(rawLimit);
  const offset = Number(rawOffset);

  const allowedTypes = [
    "PURCHASED",
    "CONSUMED",
    "DISCARDED",
    "ADJUSTED"
  ];

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    return jsonResponse({
      success: false,
      message: "Limit must be 1–100 and offset must be non-negative"
    }, 400, origin);
  }

  if (type && !allowedTypes.includes(type)) {
    return jsonResponse({
      success: false,
      message: "Invalid transaction type",
      allowed_types: allowedTypes
    }, 400, origin);
  }

  if (itemId && itemId.length > 100) {
    return jsonResponse({
      success: false,
      message: "Invalid item_id"
    }, 400, origin);
  }

  let whereClause = "WHERE i.household_id = ?";
  const bindings: (string | number)[] = ["home-001"];

  if (itemId) {
    whereClause += " AND t.item_id = ?";
    bindings.push(itemId);
  }

  if (type) {
    whereClause += " AND t.transaction_type = ?";
    bindings.push(type);
  }

  const countResult = await env.DB.prepare(`
    SELECT COUNT(*) AS total
    FROM inventory_transactions t
    INNER JOIN items i ON i.id = t.item_id
    ${whereClause}
  `).bind(...bindings).first<{ total: number }>();

  const result = await env.DB.prepare(`
    SELECT
      t.id,
      t.item_id,
      i.name AS item_name,
      i.unit,
      i.category_id,
      c.name AS category_name,
      t.batch_id,
      t.transaction_type,
      t.quantity,
      t.transaction_date,
      t.note,
      pb.purchase_date,
      pb.expiry_date,
      pb.price,
      t.created_at
    FROM inventory_transactions t
    INNER JOIN items i ON i.id = t.item_id
    INNER JOIN categories c ON c.id = i.category_id
    LEFT JOIN purchase_batches pb ON pb.id = t.batch_id
    ${whereClause}
    ORDER BY t.transaction_date DESC, t.created_at DESC, t.id DESC
    LIMIT ? OFFSET ?
  `).bind(...bindings, limit, offset)
    .all();

  return jsonResponse({
    success: true,
    count: result.results.length,
    total: countResult?.total ?? 0,
    limit,
    offset,
    data: result.results
  }, 200, origin);
}

      return jsonResponse({
        success: false,
        message: "API endpoint not found"
      }, 404, origin);

    } catch (error) {
      console.error("API error:", error);

      return jsonResponse({
        success: false,
        message: "Internal server error"
      }, 500, origin);
    }
  }
};
