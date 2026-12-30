<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import { useInventoryStore } from '@/stores/inventory'
import CategoryFilter from '@/components/inventory/CategoryFilter.vue'
import InventoryCard from '@/components/inventory/InventoryCard.vue'
const store = useInventoryStore()
const category = ref('All')
const search = ref('')
const status = ref('All')
const actionError = ref('')
const filtered = computed(() => store.summaries.filter(summary =>
  (category.value === 'All' || summary.item.category === category.value) &&
  (status.value === 'All' || summary.status === status.value) &&
  summary.item.name.toLowerCase().includes(search.value.trim().toLowerCase()),
))

async function refreshInventory() {
  try {
    await store.refresh()
  } catch {
    // The store exposes the error to the page.
  }
}

async function update(
  payload: {
    itemId: string
    quantity: number
    type: 'CONSUMED' | 'DISCARDED'
  }
) {
  actionError.value = ''
  try {
    await store.useStock(
      payload.itemId,
      payload.quantity,
      payload.type
    )
  } catch (error) {
    actionError.value = error instanceof Error
      ? error.message
      : 'Unable to update stock.'
  }
}

onMounted(() => {
  if (!store.initialized && !store.loading) {
    void refreshInventory()
  }
})
</script>
<template>
  <main class="page">
    <div class="page-heading"><div><h1>Our inventory</h1><p>Everything at home, all in one place.</p></div><RouterLink to="/add" class="btn btn-primary">＋ Add item</RouterLink></div>
    <div v-if="store.error && store.initialized" class="card page-error" role="alert">
      <span>{{ store.error }} Your previously loaded items are still shown.</span>
      <button class="btn btn-soft" :disabled="store.loading" @click="refreshInventory">
        {{ store.loading ? 'Refreshing...' : 'Try again' }}
      </button>
    </div>
    <div v-if="actionError" class="card page-error" role="alert">
      <span>{{ actionError }}</span>
      <button class="dismiss-error" type="button" aria-label="Dismiss error" @click="actionError = ''">×</button>
    </div>
    <div v-if="!store.initialized && store.loading" class="card loading-state" role="status">
      <span class="loading-spinner" aria-hidden="true"></span>
      <span>Loading your pantry items...</span>
    </div>
    <div v-else-if="!store.initialized && store.error" class="card error-state" role="alert">
      <p>We couldn't load your pantry items.</p>
      <button class="btn btn-primary" :disabled="store.loading" @click="refreshInventory">
        {{ store.loading ? 'Trying again...' : 'Try again' }}
      </button>
    </div>
    <template v-else-if="store.initialized">
      <div class="search-box">
        <Search :size="18" aria-hidden="true"/>
        <input v-model="search" aria-label="Search inventory" placeholder="Search for an item..."/>
        <select v-model="status" aria-label="Filter by stock or freshness">
          <option v-for="value in ['All', 'Available', 'Low stock', 'Out of stock', 'Use soon', 'Expired']" :key="value">{{ value }}</option>
        </select>
      </div>
      <CategoryFilter v-model="category"/>
      <div class="inventory-count">{{ filtered.length }} {{ filtered.length === 1 ? 'item' : 'items' }} shown</div>
      <div class="inventory-grid"><InventoryCard v-for="summary in filtered" :key="summary.item.id" :summary="summary" @usage="update"/></div>
      <div v-if="!filtered.length" class="card"><div class="empty-state">
        <strong>{{ store.summaries.length ? 'No matching items found' : 'Your pantry is empty' }}</strong>
        <p>{{ store.summaries.length ? 'Try another search or filter.' : 'Add a purchase to start tracking your pantry.' }}</p>
        <RouterLink v-if="!store.summaries.length" to="/add" class="btn btn-primary">＋ Add your first item</RouterLink>
      </div></div>
    </template>
  </main>
</template>
<style scoped>
.search-box{display:flex;align-items:center;gap:10px;padding:0 14px;height:48px;background:#fffefa;border:1px solid #e6e8df;border-radius:13px;margin-bottom:16px;color:#899184}.search-box input{border:0;outline:0;background:transparent;width:100%;color:#28372d}.search-box select{max-width:180px;border:0;border-left:1px solid #e6e8df;padding:8px 0 8px 10px;background:transparent;color:#536052;font-size:12px}.inventory-count{font-size:11px;color:#899184;margin:2px 0 12px}.inventory-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.page-error,.error-state{padding:16px 18px;margin:0 0 16px;color:#a33c32;display:flex;align-items:center;justify-content:space-between;gap:14px}.page-error .btn,.error-state .btn{flex-shrink:0}.dismiss-error{border:0;background:transparent;color:inherit;font-size:22px}
.loading-state{padding:22px;display:flex;align-items:center;gap:12px;color:#536052}
.loading-spinner{width:20px;height:20px;border:3px solid #e4ebdf;border-top-color:#52765a;border-radius:50%;animation:spin .8s linear infinite}
.error-state{flex-direction:column;align-items:flex-start}.error-state p{margin:0}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:900px){.inventory-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.inventory-grid{grid-template-columns:1fr}.search-box{height:auto;min-height:48px;flex-wrap:wrap;padding:9px 12px}.search-box select{max-width:none;width:100%;border-left:0;border-top:1px solid #e6e8df;padding:10px 0 2px}.page-error{align-items:flex-start;flex-direction:column}.page-error .btn,.error-state .btn{width:100%}}
</style>
