<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Minus } from 'lucide-vue-next'
import type { InventorySummary } from '@/types/inventory'
import UsageDialog from './UsageDialog.vue'
defineProps<{ summary:InventorySummary }>()
const emit = defineEmits<{ usage:[payload:{itemId:string;quantity:number;type:'CONSUMED'|'DISCARDED'}] }>()
const showUsage = ref(false)
function statusClass(status:string){return status==='Expired'||status==='Out of stock'?'pill-red':status==='Low stock'||status==='Use soon'?'pill-orange':'pill-green'}
</script>
<template>
  <article class="item-card card">
    <div class="item-card-top">
      <span class="food-icon">{{ summary.item.category==='Vegetables'?'🥬':summary.item.category==='Fruits'?'🍎':summary.item.category==='Dairy'?'🥛':summary.item.category==='Cosmetics'?'🧴':summary.item.category==='Cleaning'?'🧽':'🧺' }}</span>
      <span class="pill" :class="statusClass(summary.status)">{{ summary.status }}</span>
    </div>
    <h3>{{ summary.item.name }}</h3>
    <p>{{ summary.item.category }} · {{ summary.item.storage }}</p>
    <div class="quantity">{{ Number(summary.quantity.toFixed(2)) }} <small>{{ summary.item.unit }}</small></div>
    <div class="freshness" v-if="summary.daysRemaining !== undefined">{{ summary.daysRemaining < 0 ? 'Freshness estimate passed' : `${summary.daysRemaining} day(s) freshness remaining` }}</div>
    <div class="item-actions">
      <button class="btn btn-soft" @click="showUsage=true"><Minus :size="15"/> Use</button>
      <RouterLink class="btn btn-plain" :to="{path:'/add',query:{item:summary.item.name}}"><Plus :size="15"/> Add</RouterLink>
    </div>
    <UsageDialog v-if="showUsage" :summary="summary" @close="showUsage=false" @save="emit('usage',$event);showUsage=false"/>
  </article>
</template>
<style scoped>
.item-card{padding:17px}.item-card-top{display:flex;justify-content:space-between;align-items:center}.food-icon{width:42px;height:42px;display:grid;place-items:center;border-radius:14px;background:#f0f2e9;font-size:22px}.item-card h3{font-family:'DM Sans',sans-serif;font-size:16px;margin:13px 0 3px}.item-card p{font-size:11px;color:#899184;margin:0}.quantity{font-family:'Playfair Display',Georgia,serif;font-size:27px;margin:13px 0 3px}.quantity small{font-family:'DM Sans',sans-serif;font-size:12px;color:#899184}.freshness{font-size:10px;color:#9a794f;min-height:15px}.item-actions{display:flex;gap:6px;margin-top:13px}.item-actions .btn{padding:9px 11px;font-size:11px}
</style>
