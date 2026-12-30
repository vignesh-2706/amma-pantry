import type { Env } from '../types'
// export type { Env } from '../types'

export async function deductStock(
  env: Env,
  itemId: string,
  quantity: number,
  transactionType: "CONSUMED" | "DISCARDED",
  note: string | null
) {
  const transactionId = crypto.randomUUID();
  const transactionDate = new Date().toISOString();

  // The allocation is calculated in purchase-date order.
  // The UPDATE only happens if enough stock is available.
  // D1 batch makes the update and history insertion atomic.
  const update = env.DB.prepare(`
    WITH ordered AS (
      SELECT
        id,
        remaining_quantity,
        SUM(remaining_quantity) OVER (
          ORDER BY purchase_date ASC, created_at ASC, id ASC
          ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS cumulative_quantity
      FROM purchase_batches
      WHERE item_id = ?
        AND remaining_quantity > 0
    ),
    allocations AS (
      SELECT
        id,
        MIN(
          remaining_quantity,
          ? - (cumulative_quantity - remaining_quantity)
        ) AS quantity_to_deduct
      FROM ordered
      WHERE cumulative_quantity - remaining_quantity < ?
    ),
    available AS (
      SELECT COALESCE(SUM(remaining_quantity), 0) AS total
      FROM purchase_batches
      WHERE item_id = ?
    )
    UPDATE purchase_batches
    SET remaining_quantity = remaining_quantity - (
      SELECT quantity_to_deduct
      FROM allocations
      WHERE allocations.id = purchase_batches.id
    )
    WHERE id IN (
      SELECT id FROM allocations
    )
    AND (SELECT total FROM available) >= ?
  `).bind(
    itemId,
    quantity,
    quantity,
    itemId,
    quantity
  );

  // SQLite changes() refers to the preceding UPDATE
  // in this same D1 batch.
  const insertHistory = env.DB.prepare(`
    INSERT INTO inventory_transactions (
      id,
      item_id,
      batch_id,
      transaction_type,
      quantity,
      transaction_date,
      note
    )
    SELECT
      ?, ?, NULL, ?, ?, ?, ?
    WHERE changes() > 0
  `).bind(
    transactionId,
    itemId,
    transactionType,
    quantity,
    transactionDate,
    note
  );

  const results = await env.DB.batch([
    update,
    insertHistory
  ]);

  const historyChanges = results[1]?.meta?.changes ?? 0;

  if (historyChanges === 0) {
    return {
      success: false,
      message: "Insufficient stock or inventory item not found"
    };
  }

  return {
    success: true,
    transactionId,
    quantity,
    transactionType
  };
}
