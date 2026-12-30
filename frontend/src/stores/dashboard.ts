
import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useInventoryStore } from './inventory'
import { useShoppingStore } from './shopping'

export const useDashboardStore = defineStore('dashboard', () => {
  const inventory = useInventoryStore()
  const shopping = useShoppingStore()

  const totalItems = computed(() =>
    inventory.summaries.filter(summary => summary.quantity > 0).length
  )

  const lowStock = computed(() =>
    inventory.summaries.filter(summary =>
      summary.status === 'Low stock'
    ).length
  )

  const outOfStock = computed(() =>
    inventory.summaries.filter(summary =>
      summary.status === 'Out of stock'
    ).length
  )

  const useSoon = computed(() =>
    inventory.summaries.filter(summary =>
      summary.status === 'Use soon' || summary.status === 'Expired'
    ).length
  )

  const attentionItems = computed(() =>
    inventory.summaries.filter(summary =>
      ['Low stock', 'Out of stock', 'Use soon', 'Expired']
        .includes(summary.status)
    )
  )

  return {
    totalItems,
    lowStock,
    outOfStock,
    useSoon,
    pendingShopping: shopping.pendingCount,
    attentionItems,
  }
})
