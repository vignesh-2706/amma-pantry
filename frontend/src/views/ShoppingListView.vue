<script setup lang="ts">
import { ref } from 'vue'
import { useShoppingStore } from '@/stores/shopping'
import type { Category, Unit } from '@/types/inventory'
const store = useShoppingStore()
const categories:Category[]=['Vegetables','Fruits','Groceries','Dairy','Snacks','Cosmetics','Cleaning','Others']
const units:Unit[]=['kg','g','L','ml','pcs','packets','bottles','bunch']
const name=ref('');const category=ref<Category>('Groceries');const quantity=ref(1);const unit=ref<Unit>('pcs')
function add(){if(!name.value.trim()||quantity.value<=0)return;store.add({name:name.value.trim(),category:category.value,quantity:quantity.value,unit:unit.value});name.value='';quantity.value=1}
</script>
<template>
  <main class="page">
    <div class="page-heading"><div><h1>Shopping list</h1><p>Keep the next grocery trip simple.</p></div><span class="pill pill-green">{{ store.pendingCount }} pending</span></div>
    <section class="card add-box"><h2>Add something to buy</h2><div class="add-fields"><input v-model="name" placeholder="What do we need?"/><input v-model.number="quantity" type="number" min="0.1" step="any" aria-label="Quantity"/><select v-model="unit"><option v-for="value in units" :key="value">{{ value }}</option></select><select v-model="category"><option v-for="value in categories" :key="value">{{ value }}</option></select><button class="btn btn-primary" @click="add">＋ Add</button></div></section>
    <section class="card list-card"><div v-if="store.items.length"><div v-for="item in store.items" :key="item.id" class="shopping-row"><input type="checkbox" :checked="item.completed" @change="store.toggle(item.id)"/><div class="shopping-info" :class="{done:item.completed}"><strong>{{ item.name }}</strong><small>{{ item.category }} · {{ item.quantity }} {{ item.unit }}</small></div><button class="remove" @click="store.remove(item.id)">Remove</button></div></div><div v-else class="empty-state"><div style="font-size:34px">🛍️</div><strong>Your shopping list is clear</strong><p>Add items whenever you notice something is running low.</p></div></section>
  </main>
</template>
<style scoped>
.add-box,.list-card{padding:21px;margin-bottom:17px}.add-box h2{font-size:19px}.add-fields{display:grid;grid-template-columns:2fr .7fr 1fr 1.2fr auto;gap:8px}.add-fields input,.add-fields select{min-width:0;border:1px solid #e6e8df;border-radius:10px;padding:11px;background:white}.shopping-row{display:flex;align-items:center;gap:13px;padding:14px 2px;border-bottom:1px solid #eff0e9}.shopping-row:last-child{border:0}.shopping-row input{width:19px;height:19px;accent-color:#52765a}.shopping-info{flex:1}.shopping-info strong,.shopping-info small{display:block}.shopping-info strong{font-size:14px}.shopping-info small{font-size:11px;color:#899184;margin-top:4px}.shopping-info.done strong{text-decoration:line-through;color:#a0a69d}.remove{border:0;background:transparent;color:#b87532;font-size:11px;font-weight:700}
@media(max-width:760px){.add-fields{grid-template-columns:1fr 1fr}.add-fields input:first-child{grid-column:span 2}.add-fields button{grid-column:span 2}}
</style>
