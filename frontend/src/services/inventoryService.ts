
import type {
  Category,
  InventoryItem,
  InventoryTransaction,
  PurchaseBatch,
  ShoppingItem,
  Unit,
  StorageLocation,
} from '@/types/inventory'
import { apiRequest } from './api'

interface CategoryResponse {
  id: string
  name: Category
  icon: string | null
}

interface BatchResponse {
  id: string
  item_id: string
  purchased_quantity: number
  remaining_quantity: number
  purchase_date: string
  expiry_date: string | null
  price: number | null
  notes: string | null
}

interface InventoryResponse {
  id: string
  name: string
  unit: string
  category_id: string
  category_name: string
  minimum_quantity: number
  storage_location: string | null
  freshness_days: number | null
  current_quantity: number
  batches: string | BatchResponse[]
}

interface HistoryResponseRow {
  id: string
  item_id: string
  batch_id: string | null
  transaction_type: string
  quantity: number
  transaction_date: string
  note: string | null
}

const SHOPPING_KEY = 'amma-pantry-shopping-v1'

const readShopping = (): ShoppingItem[] => {
  try {
    return JSON.parse(localStorage.getItem(SHOPPING_KEY) || '[]')
  } catch {
    return []
  }
}

const writeShopping = (items: ShoppingItem[]) => {
  localStorage.setItem(SHOPPING_KEY, JSON.stringify(items))
}

export async function getCategories(): Promise<CategoryResponse[]> {
  return apiRequest<CategoryResponse[]>('/api/categories')
}

export async function getItems(): Promise<InventoryItem[]> {
  const rows = await apiRequest<InventoryResponse[]>('/api/inventory')

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    category: row.category_name as Category,
    unit: row.unit as Unit,
    minimumQuantity: row.minimum_quantity,
    storage: (row.storage_location || 'Kitchen shelf') as StorageLocation,
    freshnessDays: row.freshness_days ?? undefined,
  }))
}

export async function getBatches(): Promise<PurchaseBatch[]> {
  const rows = await apiRequest<InventoryResponse[]>('/api/inventory')

  return rows.flatMap(row => {
    const parsed: BatchResponse[] =
      typeof row.batches === 'string'
        ? JSON.parse(row.batches)
        : row.batches

    return parsed.map(batch => ({
      id: batch.id,
      itemId: batch.item_id,
      purchasedQuantity: batch.purchased_quantity,
      remainingQuantity: batch.remaining_quantity,
      purchaseDate: batch.purchase_date,
      expiryDate: batch.expiry_date ?? undefined,
      price: batch.price ?? undefined,
      notes: batch.notes ?? undefined,
    }))
  })
}

export async function getTransactions(): Promise<InventoryTransaction[]> {
  const rows = await apiRequest<HistoryResponseRow[]>('/api/history?limit=100')

  if (!Array.isArray(rows)) {
    throw new Error('The history API returned an unexpected response.')
  }

  return rows.map(row => ({
    id: String(row.id),
    itemId: String(row.item_id),
    batchId: row.batch_id ? String(row.batch_id) : undefined,
    type: String(row.transaction_type) as InventoryTransaction['type'],
    quantity: Number(row.quantity),
    date: String(row.transaction_date),
    note: row.note ? String(row.note) : undefined,
  }))
}

export async function createPurchase(input: {
  name: string
  category: Category
  quantity: number
  unit: Unit
  minimumQuantity: number
  storage: StorageLocation
  freshnessDays?: number
  purchaseDate: string
  expiryDate?: string
  price?: number
  notes?: string
}): Promise<void> {
  const items = await getItems()

  let item = items.find(
    entry => entry.name.toLowerCase() === input.name.trim().toLowerCase()
  )

  if (!item) {
    const categories = await getCategories()
    const category = categories.find(entry => entry.name === input.category)

    if (!category) {
      throw new Error('Selected category was not found.')
    }

    const created = await apiRequest<{ id: string }>('/api/items', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name.trim(),
        category_id: category.id,
        unit: input.unit,
        minimum_quantity: input.minimumQuantity,
        storage_location: input.storage,
        freshness_days: input.freshnessDays ?? null,
      }),
    })

    item = {
      id: created.id,
      name: input.name.trim(),
      category: input.category,
      unit: input.unit,
      minimumQuantity: input.minimumQuantity,
      storage: input.storage,
      freshnessDays: input.freshnessDays,
    }
  }

  await apiRequest('/api/purchases', {
    method: 'POST',
    body: JSON.stringify({
      item_id: item.id,
      quantity: input.quantity,
      purchase_date: input.purchaseDate,
      expiry_date: input.expiryDate || null,
      price: input.price ?? null,
      notes: input.notes ?? null,
    }),
  })
}

export async function recordUsage(
  itemId: string,
  quantity: number,
  type: 'CONSUMED' | 'DISCARDED',
  note = '',
): Promise<void> {
  await apiRequest(type === 'CONSUMED' ? '/api/usage' : '/api/discard', {
    method: 'POST',
    body: JSON.stringify({
      item_id: itemId,
      quantity,
      note,
    }),
  })
}

// Shopping list remains local for this integration stage.
export function getShoppingItems(): ShoppingItem[] {
  return readShopping()
}

export function saveShoppingItems(items: ShoppingItem[]) {
  writeShopping(items)
}

export function addShoppingItem(
  item: Omit<ShoppingItem, 'id' | 'createdAt' | 'completed'>
) {
  const list = readShopping()
  list.push({
    ...item,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString().slice(0, 10),
    completed: false,
  })
  writeShopping(list)
}

export function toggleShoppingItem(itemId: string) {
  writeShopping(
    readShopping().map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    )
  )
}

export function removeShoppingItem(itemId: string) {
  writeShopping(readShopping().filter(item => item.id !== itemId))
}
