export type Category =
  | 'Vegetables' | 'Fruits' | 'Groceries' | 'Dairy'
  | 'Snacks' | 'Cosmetics' | 'Cleaning' | 'Others'

export type Unit = 'kg' | 'g' | 'L' | 'ml' | 'pcs' | 'packets' | 'bottles' | 'bunch'
export type StorageLocation = 'Refrigerator' | 'Freezer' | 'Kitchen shelf' | 'Outside storage' | 'Bathroom'
export type TransactionType = 'PURCHASED' | 'CONSUMED' | 'DISCARDED' | 'ADJUSTED'

export interface InventoryItem {
  id: string
  name: string
  category: Category
  unit: Unit
  minimumQuantity: number
  storage: StorageLocation
  freshnessDays?: number
}

export interface PurchaseBatch {
  id: string
  itemId: string
  purchasedQuantity: number
  remainingQuantity: number
  purchaseDate: string
  expiryDate?: string
  price?: number
  notes?: string
}

export interface InventoryTransaction {
  id: string
  itemId: string
  batchId?: string
  type: TransactionType
  quantity: number
  date: string
  note?: string
}

export interface InventorySummary {
  item: InventoryItem
  quantity: number
  batches: PurchaseBatch[]
  status: 'Available' | 'Low stock' | 'Out of stock' | 'Use soon' | 'Expired'
  daysRemaining?: number
}

export interface ShoppingItem {
  id: string
  name: string
  category: Category
  quantity: number
  unit: Unit
  completed: boolean
  createdAt: string
}
