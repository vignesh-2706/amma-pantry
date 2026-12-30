<script setup lang="ts">
import { computed } from 'vue'
import { useInventoryStore } from '@/stores/inventory'
const store = useInventoryStore()
const recent = computed(() => [...store.transactions].filter(t => t.type === 'PURCHASED').slice(0,5))
function name(id:string){return store.items.find(i=>i.id===id)?.name ?? 'Item'}
</script>
<template>
  <div v-if="recent.length" class="recent-list">
    <div v-for="entry in recent" :key="entry.id" class="recent-row">
      <span class="recent-dot">＋</span><div><strong>{{ name(entry.itemId) }}</strong><small>Purchased · {{ new Date(entry.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}) }}</small></div>
      <b>{{ entry.quantity }}</b>
    </div>
  </div>
  <div v-else class="muted">No purchases recorded yet.</div>
</template>
<style scoped>
.recent-row{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #eff0e9}.recent-row:last-child{border:0}.recent-dot{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:#e9f0e5;color:#52765a}.recent-row div{flex:1}.recent-row strong,.recent-row small{display:block}.recent-row strong{font-size:13px}.recent-row small{font-size:11px;color:#899184;margin-top:3px}.recent-row b{font-size:12px;color:#52765a}
</style>
