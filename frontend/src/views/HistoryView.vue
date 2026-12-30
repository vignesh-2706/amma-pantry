<script setup lang="ts">
import { computed } from 'vue'
import { useInventoryStore } from '@/stores/inventory'
const store=useInventoryStore()
const history=computed(()=>[...store.transactions].sort((a,b)=>b.date.localeCompare(a.date)))
function name(id:string){return store.items.find(item=>item.id===id)?.name??'Item'}
function label(type:string){return type==='PURCHASED'?'Purchased':type==='CONSUMED'?'Used':type==='DISCARDED'?'Discarded':'Adjusted'}
function tone(type:string){return type==='PURCHASED'?'pill-green':type==='DISCARDED'?'pill-red':'pill-gray'}
</script>
<template>
  <main class="page">
    <div class="page-heading"><div><h1>Household history</h1><p>A record of purchases, usage and wastage.</p></div></div>
    <section class="card history-card">
      <div v-if="history.length"><div v-for="entry in history" :key="entry.id" class="history-row"><span class="history-icon">{{ entry.type==='PURCHASED'?'🛍️':entry.type==='DISCARDED'?'🗑️':'🥣' }}</span><div class="history-info"><strong>{{ name(entry.itemId) }}</strong><small>{{ new Date(entry.date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}) }} <span v-if="entry.note">· {{ entry.note }}</span></small></div><div class="history-right"><b>{{ entry.type==='PURCHASED'?'+':'−' }}{{ entry.quantity }}</b><span class="pill" :class="tone(entry.type)">{{ label(entry.type) }}</span></div></div></div>
      <div v-else class="empty-state">No activity recorded yet.</div>
    </section>
  </main>
</template>
<style scoped>
.history-card{padding:10px 22px}.history-row{display:flex;align-items:center;gap:13px;padding:15px 0;border-bottom:1px solid #eff0e9}.history-row:last-child{border:0}.history-icon{width:40px;height:40px;display:grid;place-items:center;background:#f0f2e9;border-radius:13px;font-size:19px}.history-info{flex:1}.history-info strong,.history-info small{display:block}.history-info strong{font-size:13px}.history-info small{font-size:11px;color:#899184;margin-top:4px}.history-right{text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:5px}.history-right b{font-size:13px;color:#52765a}
</style>
