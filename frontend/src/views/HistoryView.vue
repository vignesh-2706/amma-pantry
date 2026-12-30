<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useInventoryStore } from '@/stores/inventory'
const store = useInventoryStore()
const search = ref('')
const typeFilter = ref('All')
const history = computed(() => [...store.transactions]
  .filter(entry => typeFilter.value === 'All' || entry.type === typeFilter.value)
  .filter(entry => {
    const itemName = store.items.find(item => item.id === entry.itemId)?.name ?? ''
    const query = search.value.trim().toLowerCase()
    return !query || itemName.toLowerCase().includes(query) || entry.note?.toLowerCase().includes(query)
  })
  .sort((a, b) => b.date.localeCompare(a.date)))

function name(id: string) { return store.items.find(item => item.id === id)?.name ?? 'Item' }
function label(type: string) { return type === 'PURCHASED' ? 'Purchased' : type === 'CONSUMED' ? 'Used' : type === 'DISCARDED' ? 'Discarded' : 'Adjusted' }
function tone(type: string) { return type === 'PURCHASED' ? 'pill-green' : type === 'DISCARDED' ? 'pill-red' : 'pill-gray' }

async function refreshHistory() {
  try {
    await store.refresh()
  } catch {
    // The store exposes the error to the page.
  }
}

onMounted(() => {
  if (!store.initialized && !store.loading) {
    void refreshHistory()
  }
})
</script>
<template>
  <main class="page">
    <div class="page-heading"><div><h1>Household history</h1><p>A record of purchases, usage and wastage.</p></div></div>
    <div v-if="store.error && store.initialized" class="card history-error" role="alert">
      <span>{{ store.error }}</span>
      <button class="btn btn-soft" :disabled="store.loading" @click="refreshHistory">
        {{ store.loading ? 'Refreshing...' : 'Try again' }}
      </button>
    </div>
    <section v-if="!store.initialized && store.loading" class="card history-state" role="status">
      <span class="loading-spinner" aria-hidden="true"></span>
      <span>Loading household history...</span>
    </section>
    <section v-else-if="!store.initialized && store.error" class="card history-state" role="alert">
      <p>We couldn't load household history.</p>
      <button class="btn btn-primary" @click="refreshHistory">Try again</button>
    </section>
    <template v-else-if="store.initialized">
      <div class="history-filters">
        <label class="history-search">
          <span class="sr-only">Search history</span>
          <input v-model="search" placeholder="Search item or note..."/>
        </label>
        <label>
          <span class="sr-only">Filter by activity type</span>
          <select v-model="typeFilter">
            <option>All</option>
            <option value="PURCHASED">Purchases</option>
            <option value="CONSUMED">Used</option>
            <option value="DISCARDED">Discarded</option>
            <option value="ADJUSTED">Adjusted</option>
          </select>
        </label>
      </div>
    <section class="card history-card">
      <div v-if="history.length">
        <div class="history-count">Showing {{ history.length }} recent record(s)</div>
        <div v-for="entry in history" :key="entry.id" class="history-row">
          <span class="history-icon">{{ entry.type==='PURCHASED'?'🛍️':entry.type==='DISCARDED'?'🗑️':'🥣' }}</span>
          <div class="history-info">
            <strong>{{ name(entry.itemId) }}</strong>
            <small>{{ new Date(entry.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}) }} <span v-if="entry.note">· {{ entry.note }}</span></small>
          </div>
          <div class="history-right"><b>{{ entry.type==='PURCHASED'?'+':'−' }}{{ entry.quantity }}</b><span class="pill" :class="tone(entry.type)">{{ label(entry.type) }}</span></div>
        </div>
      </div>
      <div v-else class="empty-state">
        {{ store.transactions.length ? 'No records match these filters.' : 'No activity recorded yet.' }}
      </div>
    </section>
    </template>
  </main>
</template>
<style scoped>
.history-filters{display:flex;gap:10px;margin-bottom:14px}.history-filters input,.history-filters select{min-height:44px;padding:10px 13px;border:1px solid #e6e8df;border-radius:12px;background:#fffefa;color:#28372d}.history-search{flex:1}.history-search input{width:100%}.history-card{padding:10px 22px}.history-count{padding:8px 0 2px;color:#899184;font-size:11px}.history-row{display:flex;align-items:center;gap:13px;padding:15px 0;border-bottom:1px solid #eff0e9}.history-row:last-child{border:0}.history-icon{width:40px;height:40px;flex:0 0 auto;display:grid;place-items:center;background:#f0f2e9;border-radius:13px;font-size:19px}.history-info{flex:1;min-width:0}.history-info strong,.history-info small{display:block}.history-info strong{font-size:13px}.history-info small{font-size:11px;color:#899184;margin-top:4px;overflow-wrap:anywhere}.history-right{text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:0 0 auto}.history-right b{font-size:13px;color:#52765a}.history-error,.history-state{padding:17px 20px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:14px}.history-error{color:#a33c32}.history-state{color:#536052}.history-state p{margin:0}.loading-spinner{width:20px;height:20px;border:3px solid #e4ebdf;border-top-color:#52765a;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media(max-width:600px){.history-filters{flex-direction:column}.history-filters label,.history-filters select{width:100%}.history-card{padding:8px 14px}.history-row{gap:9px}.history-icon{width:34px;height:34px;font-size:16px}.history-info small{font-size:10px}.history-right .pill{font-size:9px;padding:4px 7px}.history-error,.history-state{align-items:flex-start;flex-direction:column}}
</style>
