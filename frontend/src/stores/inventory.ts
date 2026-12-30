
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  InventoryItem,
  InventorySummary,
  PurchaseBatch,
  InventoryTransaction,
} from '@/types/inventory'

import {
  createPurchase,
  getBatches,
  getItems,
  getTransactions,
  recordUsage,
} from '@/services/inventoryService'

function daysBetween(start: string, end: string) {
  const a = new Date(`${start}T00:00:00`)
  const b = new Date(`${end}T00:00:00`)
  return Math.floor((b.getTime() - a.getTime()) / 86400000)
}

const today = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const useInventoryStore = defineStore('inventory', () => {
  const items = ref<InventoryItem[]>([])
  const batches = ref<PurchaseBatch[]>([])
  const transactions = ref<InventoryTransaction[]>([])

  const loading = ref(false)
  const initialized = ref(false)
  const error = ref('')

  const summaries = computed<InventorySummary[]>(() =>
    items.value.map(item => {
      const itemBatches = batches.value.filter(
        batch => batch.itemId === item.id
      )

      const quantity = itemBatches.reduce(
        (sum, batch) => sum + batch.remainingQuantity,
        0
      )

      const active = itemBatches.filter(
        batch => batch.remainingQuantity > 0
      )

      let daysRemaining: number | undefined

      let status: InventorySummary['status'] =
        quantity <= 0
          ? 'Out of stock'
          : quantity <= item.minimumQuantity
            ? 'Low stock'
            : 'Available'

      const dated = active
        .map(batch => {
          if (batch.expiryDate) {
            return {
              days: daysBetween(today(), batch.expiryDate),
            }
          }

          if (item.freshnessDays !== undefined) {
            return {
              days:
                item.freshnessDays -
                daysBetween(batch.purchaseDate, today()),
            }
          }

          return undefined
        })
        .filter(
          (value): value is { days: number } => value !== undefined
        )

      if (dated.length) {
        daysRemaining = Math.min(...dated.map(value => value.days))

        if (daysRemaining < 0) status = 'Expired'
        else if (daysRemaining <= 3 && quantity > 0) status = 'Use soon'
      }

      return {
        item,
        quantity,
        batches: itemBatches,
        status,
        daysRemaining,
      }
    })
  )

  async function refresh() {
    loading.value = true
    error.value = ''

    try {
      const [newItems, newBatches, newTransactions] =
        await Promise.all([
          getItems(),
          getBatches(),
          getTransactions(),
        ])

      items.value = newItems
      batches.value = newBatches
      transactions.value = newTransactions
      initialized.value = true
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Unable to load inventory.'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function purchase(
    input: Parameters<typeof createPurchase>[0]
  ) {
    await createPurchase(input)
    await refresh()
  }

  async function useStock(
    itemId: string,
    quantity: number,
    type: 'CONSUMED' | 'DISCARDED',
    note = ''
  ) {
    await recordUsage(itemId, quantity, type, note)
    await refresh()
  }

  return {
    items,
    batches,
    transactions,
    summaries,
    loading,
    initialized,
    error,
    refresh,
    purchase,
    useStock,
  }
})
