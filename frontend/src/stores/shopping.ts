import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { ShoppingItem } from '@/types/inventory'
import { addShoppingItem, getShoppingItems, removeShoppingItem, toggleShoppingItem } from '@/services/inventoryService'

export const useShoppingStore = defineStore('shopping', () => {
  const items = ref<ShoppingItem[]>(getShoppingItems())
  const pendingCount = computed(() => items.value.filter((item) => !item.completed).length)
  function refresh() { items.value = getShoppingItems() }
  function add(input: Omit<ShoppingItem, 'id' | 'createdAt' | 'completed'>) { addShoppingItem(input); refresh() }
  function toggle(id: string) { toggleShoppingItem(id); refresh() }
  function remove(id: string) { removeShoppingItem(id); refresh() }
  return { items, pendingCount, refresh, add, toggle, remove }
})
