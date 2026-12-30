import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { InventoryItem, InventorySummary, PurchaseBatch, InventoryTransaction } from '@/types/inventory'
import { createPurchase, getBatches, getItems, getTransactions, recordUsage } from '@/services/inventoryService'

function daysBetween(start: string, end: string) {
  const a = new Date(`${start}T00:00:00`)
  const b = new Date(`${end}T00:00:00`)
  return Math.floor((b.getTime() - a.getTime()) / 86400000)
}
const today = () => new Date().toISOString().slice(0,10)

export const useInventoryStore = defineStore('inventory', () => {
  const items = ref<InventoryItem[]>(getItems())
  const batches = ref<PurchaseBatch[]>(getBatches())
  const transactions = ref<InventoryTransaction[]>(getTransactions())

  const summaries = computed<InventorySummary[]>(() => items.value.map((item) => {
    const itemBatches = batches.value.filter((batch) => batch.itemId === item.id)
    const quantity = itemBatches.reduce((sum, batch) => sum + batch.remainingQuantity, 0)
    const active = itemBatches.filter((batch) => batch.remainingQuantity > 0)
    let daysRemaining: number | undefined
    let status: InventorySummary['status'] = quantity <= 0 ? 'Out of stock' : quantity <= item.minimumQuantity ? 'Low stock' : 'Available'

    const dated = active.map((batch) => {
      if (batch.expiryDate) return { days:daysBetween(today(), batch.expiryDate), actual:true }
      if (item.freshnessDays !== undefined) return { days:item.freshnessDays - daysBetween(batch.purchaseDate, today()), actual:false }
      return undefined
    }).filter((value): value is { days:number; actual:boolean } => value !== undefined)
    if (dated.length) {
      daysRemaining = Math.min(...dated.map((value) => value.days))
      if (daysRemaining < 0) status = 'Expired'
      else if (daysRemaining <= 3 && quantity > 0) status = 'Use soon'
    }
    return { item, quantity, batches:itemBatches, status, daysRemaining }
  }))

  function refresh() {
    items.value = getItems()
    batches.value = getBatches()
    transactions.value = getTransactions()
  }
  function purchase(input: Parameters<typeof createPurchase>[0]) {
    createPurchase(input)
    refresh()
  }
  function useStock(itemId: string, quantity: number, type: 'CONSUMED' | 'DISCARDED', note = '') {
    recordUsage(itemId, quantity, type, note)
    refresh()
  }
  function updateItem(updated: InventoryItem) {
    const index = items.value.findIndex((item) => item.id === updated.id)
    if (index >= 0) {
      items.value[index] = updated
      localStorage.setItem('amma-pantry-items-v1', JSON.stringify(items.value))
    }
  }

  return { items, batches, transactions, summaries, refresh, purchase, useStock, updateItem }
})
