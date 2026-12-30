<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from 'lucide-vue-next'
import { useInventoryStore } from '@/stores/inventory'
import CategoryFilter from '@/components/inventory/CategoryFilter.vue'
import InventoryCard from '@/components/inventory/InventoryCard.vue'
const store = useInventoryStore()
const category = ref('All')
const search = ref('')
const filtered = computed(() => store.summaries.filter(summary =>
  (category.value === 'All' || summary.item.category === category.value) &&
  summary.item.name.toLowerCase().includes(search.value.toLowerCase()),
))
function update(payload:{itemId:string;quantity:number;type:'CONSUMED'|'DISCARDED'}) {
  try { store.useStock(payload.itemId,payload.quantity,payload.type) }
  catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to update stock.') }
}
</script>
<template>
  <main class="page">
    <div class="page-heading"><div><h1>Our inventory</h1><p>Everything at home, all in one place.</p></div><RouterLink to="/add" class="btn btn-primary">＋ Add item</RouterLink></div>
    <div class="search-box"><Search :size="18"/><input v-model="search" placeholder="Search for an item..."/></div>
    <CategoryFilter v-model="category"/>
    <div class="inventory-count">{{ filtered.length }} item(s) shown</div>
    <div class="inventory-grid"><InventoryCard v-for="summary in filtered" :key="summary.item.id" :summary="summary" @usage="update"/></div>
    <div v-if="!filtered.length" class="card"><div class="empty-state">No matching items found.</div></div>
  </main>
</template>
<style scoped>
.search-box{display:flex;align-items:center;gap:10px;padding:0 14px;height:48px;background:#fffefa;border:1px solid #e6e8df;border-radius:13px;margin-bottom:16px;color:#899184}.search-box input{border:0;outline:0;background:transparent;width:100%;color:#28372d}.inventory-count{font-size:11px;color:#899184;margin:2px 0 12px}.inventory-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
@media(max-width:900px){.inventory-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.inventory-grid{grid-template-columns:1fr}}
</style>
