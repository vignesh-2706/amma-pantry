import type { InventoryItem, InventoryTransaction, PurchaseBatch, ShoppingItem } from '@/types/inventory'

const KEYS = {
  items: 'amma-pantry-items-v1',
  batches: 'amma-pantry-batches-v1',
  transactions: 'amma-pantry-transactions-v1',
  shopping: 'amma-pantry-shopping-v1',
}

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}
function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}
const id = () => crypto.randomUUID()
const today = () => new Date().toISOString().slice(0, 10)

const sampleItems: InventoryItem[] = [
  { id:'item-tomato', name:'Tomato', category:'Vegetables', unit:'g', minimumQuantity:250, storage:'Refrigerator', freshnessDays:6 },
  { id:'item-onion', name:'Onion', category:'Vegetables', unit:'kg', minimumQuantity:0.5, storage:'Outside storage', freshnessDays:20 },
  { id:'item-spinach', name:'Spinach', category:'Vegetables', unit:'bunch', minimumQuantity:1, storage:'Refrigerator', freshnessDays:3 },
  { id:'item-potato', name:'Potato', category:'Vegetables', unit:'kg', minimumQuantity:0.5, storage:'Outside storage', freshnessDays:21 },
  { id:'item-milk', name:'Milk', category:'Dairy', unit:'ml', minimumQuantity:500, storage:'Refrigerator' },
  { id:'item-rice', name:'Rice', category:'Groceries', unit:'kg', minimumQuantity:1, storage:'Kitchen shelf' },
  { id:'item-sugar', name:'Sugar', category:'Groceries', unit:'g', minimumQuantity:500, storage:'Kitchen shelf' },
  { id:'item-shampoo', name:'Shampoo', category:'Cosmetics', unit:'bottles', minimumQuantity:1, storage:'Bathroom' },
  { id:'item-detergent', name:'Detergent', category:'Cleaning', unit:'kg', minimumQuantity:1, storage:'Kitchen shelf' },
]

const sampleBatches: PurchaseBatch[] = [
  { id:'batch-tomato', itemId:'item-tomato', purchasedQuantity:1000, remainingQuantity:750, purchaseDate:today(), price:40 },
  { id:'batch-onion', itemId:'item-onion', purchasedQuantity:2, remainingQuantity:2, purchaseDate:today() },
  { id:'batch-spinach', itemId:'item-spinach', purchasedQuantity:2, remainingQuantity:1, purchaseDate:today() },
  { id:'batch-potato', itemId:'item-potato', purchasedQuantity:2, remainingQuantity:1.5, purchaseDate:today() },
  { id:'batch-milk', itemId:'item-milk', purchasedQuantity:1000, remainingQuantity:500, purchaseDate:today(), expiryDate:today() },
  { id:'batch-rice', itemId:'item-rice', purchasedQuantity:5, remainingQuantity:5, purchaseDate:today() },
  { id:'batch-sugar', itemId:'item-sugar', purchasedQuantity:1000, remainingQuantity:250, purchaseDate:today() },
  { id:'batch-shampoo', itemId:'item-shampoo', purchasedQuantity:1, remainingQuantity:1, purchaseDate:today() },
  { id:'batch-detergent', itemId:'item-detergent', purchasedQuantity:2, remainingQuantity:2, purchaseDate:today() },
]

export function getItems() {
  const existing = localStorage.getItem(KEYS.items)
  if (!existing) {
    write(KEYS.items, sampleItems)
    write(KEYS.batches, sampleBatches)
    write<InventoryTransaction[]>(KEYS.transactions, [
      { id:'txn-demo', itemId:'item-tomato', batchId:'batch-tomato', type:'CONSUMED', quantity:250, date:today(), note:'Sample usage' },
    ])
  }
  return read<InventoryItem[]>(KEYS.items, [])
}
export function saveItems(items: InventoryItem[]) { write(KEYS.items, items) }
export function getBatches() { getItems(); return read<PurchaseBatch[]>(KEYS.batches, []) }
export function saveBatches(batches: PurchaseBatch[]) { write(KEYS.batches, batches) }
export function getTransactions() { getItems(); return read<InventoryTransaction[]>(KEYS.transactions, []) }
export function saveTransactions(transactions: InventoryTransaction[]) { write(KEYS.transactions, transactions) }
export function getShoppingItems() { return read<ShoppingItem[]>(KEYS.shopping, []) }
export function saveShoppingItems(items: ShoppingItem[]) { write(KEYS.shopping, items) }

export function createPurchase(input: {
  name: string; category: InventoryItem['category']; quantity: number; unit: InventoryItem['unit']
  minimumQuantity: number; storage: InventoryItem['storage']; freshnessDays?: number
  purchaseDate: string; expiryDate?: string; price?: number; notes?: string
}) {
  const items = getItems()
  let item = items.find((entry) => entry.name.toLowerCase() === input.name.trim().toLowerCase())
  if (!item) {
    item = {
      id: id(), name: input.name.trim(), category: input.category, unit: input.unit,
      minimumQuantity: input.minimumQuantity, storage: input.storage, freshnessDays: input.freshnessDays,
    }
    items.push(item)
    saveItems(items)
  } else {
    // Existing catalogue item keeps its master settings; each purchase remains a separate batch.
  }
  const batches = getBatches()
  const batch: PurchaseBatch = {
    id: id(), itemId: item.id, purchasedQuantity: input.quantity, remainingQuantity: input.quantity,
    purchaseDate: input.purchaseDate, expiryDate: input.expiryDate, price: input.price, notes: input.notes,
  }
  batches.push(batch)
  saveBatches(batches)
  const transactions = getTransactions()
  transactions.unshift({ id:id(), itemId:item.id, batchId:batch.id, type:'PURCHASED', quantity:input.quantity, date:input.purchaseDate })
  saveTransactions(transactions)
  return item
}

export function recordUsage(itemId: string, quantity: number, type: 'CONSUMED' | 'DISCARDED', note = '') {
  const batches = getBatches().sort((a,b) => a.purchaseDate.localeCompare(b.purchaseDate))
  const available = batches.filter((batch) => batch.itemId === itemId && batch.remainingQuantity > 0)
    .reduce((sum, batch) => sum + batch.remainingQuantity, 0)
  if (quantity <= 0 || quantity > available + 0.000001) throw new Error('Enter a quantity that is available in stock.')
  let remaining = quantity
  const changed: PurchaseBatch[] = []
  for (const batch of batches) {
    if (batch.itemId !== itemId || remaining <= 0) continue
    const deducted = Math.min(batch.remainingQuantity, remaining)
    batch.remainingQuantity = Number((batch.remainingQuantity - deducted).toFixed(3))
    remaining = Number((remaining - deducted).toFixed(3))
    changed.push(batch)
  }
  saveBatches(batches)
  const itemTransactions = getTransactions()
  itemTransactions.unshift({ id:id(), itemId, type, quantity, date:today(), note })
  saveTransactions(itemTransactions)
  return changed
}

export function addShoppingItem(item: Omit<ShoppingItem, 'id' | 'createdAt' | 'completed'>) {
  const list = getShoppingItems()
  list.push({ ...item, id:id(), createdAt:today(), completed:false })
  saveShoppingItems(list)
}
export function toggleShoppingItem(itemId: string) {
  const list = getShoppingItems().map((item) => item.id === itemId ? { ...item, completed:!item.completed } : item)
  saveShoppingItems(list)
}
export function removeShoppingItem(itemId: string) {
  saveShoppingItems(getShoppingItems().filter((item) => item.id !== itemId))
}
export function resetDemoData() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key))
  getItems()
}
