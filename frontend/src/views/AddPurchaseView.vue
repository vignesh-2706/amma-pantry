<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInventoryStore } from '@/stores/inventory'
import type { Category, StorageLocation, Unit } from '@/types/inventory'
const store = useInventoryStore()
const route = useRoute()
const router = useRouter()
const categories:Category[] = ['Vegetables','Fruits','Groceries','Dairy','Snacks','Cosmetics','Cleaning','Others']
const units:Unit[] = ['kg','g','L','ml','pcs','packets','bottles','bunch']
const locations:StorageLocation[] = ['Refrigerator','Freezer','Kitchen shelf','Outside storage','Bathroom']
const form = ref({ name:'', category:'Vegetables' as Category, quantity:1, unit:'kg' as Unit, minimumQuantity:0.25, storage:'Refrigerator' as StorageLocation, purchaseDate:new Date().toISOString().slice(0,10), expiryDate:'', freshnessDays:6, price:'', notes:'' })
const error = ref('')
const success = ref(false)
const knownItem = computed(() => store.items.find(item => item.name.toLowerCase() === form.value.name.trim().toLowerCase()))
watch(() => route.query.item, (value) => { if (typeof value === 'string') form.value.name = value }, {immediate:true})
async function submit() {
  error.value=''; success.value=false
  if (!form.value.name.trim()) { error.value='Please enter an item name.'; return }
  if (form.value.quantity <= 0 || !Number.isFinite(form.value.quantity)) { error.value='Quantity must be greater than zero.'; return }
  if (form.value.minimumQuantity < 0) { error.value='Minimum quantity cannot be negative.'; return }
  if (form.value.expiryDate && form.value.expiryDate < form.value.purchaseDate) { error.value='Expiry date cannot be before purchase date.'; return }
try {
  await store.purchase({
    ...form.value,
    price: form.value.price ? Number(form.value.price) : undefined,
    expiryDate: form.value.expiryDate || undefined,
    notes: form.value.notes || undefined,
  })

  success.value = true
  setTimeout(() => router.push('/inventory'), 650)
} catch (err) {
  error.value =
    err instanceof Error
      ? err.message
      : 'Unable to save this purchase. Please try again.'
}
}
</script>
<template>
  <main class="page">
    <div class="page-heading"><div><h1>Add a purchase</h1><p>Record something new that has come home.</p></div><RouterLink to="/inventory" class="btn btn-soft">← Inventory</RouterLink></div>
    <form class="purchase-form card" @submit.prevent="submit">
      <div class="form-intro"><span>🧺</span><div><strong>What did Amma bring home?</strong><small>Each purchase is saved separately so we can track its age.</small></div></div>
      <div class="field full"><label>Item name *</label><input v-model="form.name" list="known-items" placeholder="e.g. Tomatoes, Rice, Milk" required/><datalist id="known-items"><option v-for="item in store.items" :key="item.id" :value="item.name"/></datalist><small v-if="knownItem" class="hint">Existing item found. This will add a new purchase batch.</small></div>
      <div class="form-grid">
        <div class="field"><label>Category *</label><select v-model="form.category"><option v-for="value in categories" :key="value">{{ value }}</option></select></div>
        <div class="field"><label>Quantity *</label><input v-model.number="form.quantity" type="number" min="0.001" step="any" required/></div>
        <div class="field"><label>Unit *</label><select v-model="form.unit"><option v-for="value in units" :key="value">{{ value }}</option></select></div>
        <div class="field"><label>Minimum stock alert</label><input v-model.number="form.minimumQuantity" type="number" min="0" step="any"/></div>
        <div class="field"><label>Storage location</label><select v-model="form.storage"><option v-for="value in locations" :key="value">{{ value }}</option></select></div>
        <div class="field"><label>Purchase date *</label><input v-model="form.purchaseDate" type="date" required/></div>
        <div class="field"><label>Actual expiry date (optional)</label><input v-model="form.expiryDate" type="date"/></div>
        <div class="field"><label>Freshness estimate (days)</label><input v-model.number="form.freshnessDays" type="number" min="1" max="365"/></div>
        <div class="field"><label>Price (₹, optional)</label><input v-model="form.price" type="number" min="0" step="0.01" placeholder="e.g. 40"/></div>
        <div class="field"><label>Notes (optional)</label><input v-model="form.notes" placeholder="Any useful note"/></div>
      </div>
      <p class="form-note">Tip: For packaged goods, enter the printed expiry date. For vegetables, use the freshness estimate as a reminder only.</p>
      <p v-if="error" class="error">{{ error }}</p><p v-if="success" class="success">Purchase saved. Opening inventory…</p>
      <div class="form-actions"><RouterLink to="/inventory" class="btn btn-soft">Cancel</RouterLink><button type="submit" class="btn btn-primary">Save purchase</button></div>
    </form>
  </main>
</template>
<style scoped>
.purchase-form{max-width:760px;padding:25px}.form-intro{display:flex;align-items:center;gap:13px;padding-bottom:20px;border-bottom:1px solid #eff0e9;margin-bottom:20px}.form-intro>span{font-size:27px;background:#eef2e9;border-radius:14px;padding:10px}.form-intro strong,.form-intro small{display:block}.form-intro small{font-size:11px;color:#899184;margin-top:4px}.field.full{margin-bottom:16px}.hint{color:#52765a;font-size:11px}.form-note{font-size:11px;line-height:1.6;color:#8a806d;background:#f7f2e8;padding:12px;border-radius:10px;margin:20px 0}.form-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:20px}.error{color:#b94e43;font-size:12px}.success{color:#4f7955;font-size:12px;font-weight:700}
</style>
