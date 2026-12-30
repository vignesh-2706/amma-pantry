<script setup lang="ts">
import type { InventorySummary } from '@/types/inventory'
defineProps<{ summary:InventorySummary }>()
</script>
<template>
  <div class="attention-row">
    <span class="attention-emoji">{{ summary.item.category === 'Vegetables' ? '🥬' : summary.item.category === 'Dairy' ? '🥛' : '🧺' }}</span>
    <div class="attention-info"><strong>{{ summary.item.name }}</strong><small>{{ summary.status === 'Use soon' || summary.status === 'Expired' ? (summary.daysRemaining !== undefined && summary.daysRemaining < 0 ? 'Estimated freshness passed' : `${summary.daysRemaining} day(s) remaining`) : `${summary.quantity} ${summary.item.unit} remaining` }}</small></div>
    <span class="pill" :class="summary.status === 'Expired' || summary.status === 'Out of stock' ? 'pill-red' : 'pill-orange'">{{ summary.status }}</span>
  </div>
</template>
<style scoped>
.attention-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #eff0e9}.attention-row:last-child{border:0}.attention-emoji{width:42px;height:42px;display:grid;place-items:center;background:#f1f3e9;border-radius:13px;font-size:21px}.attention-info{flex:1;min-width:0}.attention-info strong,.attention-info small{display:block}.attention-info strong{font-size:13px}.attention-info small{font-size:11px;color:#899184;margin-top:4px}
</style>
