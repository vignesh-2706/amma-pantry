<script setup lang="ts">
import { ref } from 'vue'
import type { InventorySummary } from '@/types/inventory'
defineProps<{ summary:InventorySummary }>()
const emit = defineEmits<{ close:[]; save:[payload:{itemId:string;quantity:number;type:'CONSUMED'|'DISCARDED'}] }>()
const quantity = ref<number>(0)
const type = ref<'CONSUMED'|'DISCARDED'>('CONSUMED')
const error = ref('')
function submit(itemId:string, available:number){
  if (!quantity.value || quantity.value <= 0 || quantity.value > available) { error.value='Enter a quantity within the available stock.'; return }
  emit('save',{itemId,quantity:quantity.value,type:type.value})
}
</script>
<template>
  <div class="overlay" @click.self="emit('close')">
    <section class="dialog card">
      <button class="close" @click="emit('close')">×</button>
      <h2>Update {{ summary.item.name }}</h2>
      <p class="muted">Available: {{ summary.quantity }} {{ summary.item.unit }}</p>
      <div class="field"><label>What happened?</label><select v-model="type"><option value="CONSUMED">Used at home</option><option value="DISCARDED">Discarded / spoiled</option></select></div>
      <div class="field"><label>Quantity ({{ summary.item.unit }})</label><input v-model.number="quantity" type="number" min="0.001" :max="summary.quantity" step="any" placeholder="Enter quantity"/></div>
      <p v-if="error" class="error">{{ error }}</p>
      <div class="actions"><button class="btn btn-soft" @click="emit('close')">Cancel</button><button class="btn btn-primary" @click="submit(summary.item.id,summary.quantity)">Save update</button></div>
    </section>
  </div>
</template>
<style scoped>
.overlay{position:fixed;inset:0;z-index:50;background:#17251c66;display:grid;place-items:center;padding:18px}.dialog{position:relative;width:min(420px,100%);padding:25px}.dialog h2{margin:0 30px 7px 0}.dialog .field{margin-top:17px}.close{position:absolute;right:16px;top:12px;border:0;background:none;font-size:27px;color:#899184}.actions{display:flex;justify-content:flex-end;gap:8px;margin-top:22px}.error{color:#b94e43;font-size:12px}
</style>
