<script setup lang="ts">
import { computed, ref } from 'vue'
import { useShoppingStore } from '@/stores/shopping'
import type { Category, Unit } from '@/types/inventory'

const store = useShoppingStore()
const categories: Category[] = ['Vegetables', 'Fruits', 'Groceries', 'Dairy', 'Snacks', 'Cosmetics', 'Cleaning', 'Others']
const units: Unit[] = ['kg', 'g', 'L', 'ml', 'pcs', 'packets', 'bottles', 'bunch']
const name = ref('')
const category = ref<Category>('Groceries')
const quantity = ref(1)
const unit = ref<Unit>('pcs')
const errorMessage = ref('')
const pendingItems = computed(() => store.items.filter(item => !item.completed))
const completedItems = computed(() => store.items.filter(item => item.completed))

function add() {
  const trimmedName = name.value.trim()
  if (!trimmedName) {
    errorMessage.value = 'Enter an item name to add it to the list.'
    return
  }
  if (!Number.isFinite(quantity.value) || quantity.value <= 0) {
    errorMessage.value = 'Enter a quantity greater than zero.'
    return
  }

  store.add({
    name: trimmedName,
    category: category.value,
    quantity: quantity.value,
    unit: unit.value,
  })
  name.value = ''
  quantity.value = 1
  errorMessage.value = ''
}
</script>
<template>
  <main class="page">
    <div class="page-heading">
      <div><h1>Shopping list</h1><p>Keep the next grocery trip simple.</p></div>
      <span class="pill pill-green">{{ store.pendingCount }} pending</span>
    </div>
    <p class="storage-note">This list is currently saved in this browser on this device.</p>
    <section class="card add-box">
      <h2>Add something to buy</h2>
      <form class="add-fields" @submit.prevent="add">
        <input v-model="name" required maxlength="100" placeholder="What do we need?" aria-label="Item name"/>
        <input v-model.number="quantity" type="number" min="0.1" step="any" required aria-label="Quantity"/>
        <select v-model="unit" aria-label="Unit"><option v-for="value in units" :key="value">{{ value }}</option></select>
        <select v-model="category" aria-label="Category"><option v-for="value in categories" :key="value">{{ value }}</option></select>
        <button class="btn btn-primary" type="submit">＋ Add</button>
      </form>
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
    </section>
    <section class="card list-card">
      <div v-if="pendingItems.length">
        <h2 class="list-heading">To buy <span>{{ pendingItems.length }}</span></h2>
        <div v-for="item in pendingItems" :key="item.id" class="shopping-row">
          <input type="checkbox" :checked="item.completed" :aria-label="`Mark ${item.name} as purchased`" @change="store.toggle(item.id)"/>
          <div class="shopping-info"><strong>{{ item.name }}</strong><small>{{ item.category }} · {{ item.quantity }} {{ item.unit }}</small></div>
          <button class="remove" :aria-label="`Remove ${item.name}`" @click="store.remove(item.id)">Remove</button>
        </div>
      </div>
      <div v-else-if="!completedItems.length" class="empty-state">
        <div class="empty-icon">🛍️</div>
        <strong>Your shopping list is clear</strong>
        <p>Add items whenever you notice something is running low.</p>
      </div>
      <div v-else class="empty-pending">Everything on the list is marked as purchased. Nice work!</div>

      <div v-if="completedItems.length" class="completed-section">
        <h2 class="list-heading">Purchased <span>{{ completedItems.length }}</span></h2>
        <div v-for="item in completedItems" :key="item.id" class="shopping-row">
          <input type="checkbox" :checked="item.completed" :aria-label="`Mark ${item.name} as not purchased`" @change="store.toggle(item.id)"/>
          <div class="shopping-info done"><strong>{{ item.name }}</strong><small>{{ item.category }} · {{ item.quantity }} {{ item.unit }}</small></div>
          <button class="remove" :aria-label="`Remove ${item.name}`" @click="store.remove(item.id)">Remove</button>
        </div>
      </div>
    </section>
  </main>
</template>
<style scoped>
.storage-note{margin:-12px 0 16px;color:#899184;font-size:12px}
.add-box,.list-card{padding:21px;margin-bottom:17px}.add-box h2{font-size:19px}.add-fields{display:grid;grid-template-columns:2fr .7fr 1fr 1.2fr auto;gap:8px}.add-fields input,.add-fields select{min-width:0;min-height:44px;border:1px solid #e6e8df;border-radius:10px;padding:11px;background:white;color:#28372d}.add-fields input:focus,.add-fields select:focus{outline:2px solid rgba(82,118,90,.2);border-color:#52765a}.form-error{margin:12px 0 0;color:#a33c32;font-size:13px}.list-heading{display:flex;align-items:center;gap:8px;margin:2px 0 8px;color:#536052;font-size:15px}.list-heading span{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:99px;background:#edf3e9;color:#52765a;font:700 11px 'DM Sans',sans-serif}.shopping-row{display:flex;align-items:center;gap:13px;padding:14px 2px;border-bottom:1px solid #eff0e9}.shopping-row:last-child{border:0}.shopping-row input{width:19px;height:19px;accent-color:#52765a;flex:0 0 auto}.shopping-info{flex:1;min-width:0}.shopping-info strong,.shopping-info small{display:block}.shopping-info strong{font-size:14px;overflow-wrap:anywhere}.shopping-info small{font-size:11px;color:#899184;margin-top:4px}.shopping-info.done strong{text-decoration:line-through;color:#a0a69d}.remove{border:0;background:transparent;color:#b87532;font-size:11px;font-weight:700;padding:8px}.completed-section{border-top:1px solid #eff0e9;margin-top:10px;padding-top:18px}.empty-icon{font-size:34px;margin-bottom:8px}.empty-state p{margin:8px 0 0}.empty-pending{padding:12px 0;color:#52765a;font-size:13px}
@media(max-width:760px){.add-fields{grid-template-columns:1fr 1fr}.add-fields input:first-child{grid-column:span 2}.add-fields button{grid-column:span 2}}
@media(max-width:480px){.add-box,.list-card{padding:16px}.shopping-row{gap:9px}.remove{font-size:10px}}
</style>
