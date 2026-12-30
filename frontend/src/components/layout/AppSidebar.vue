<script setup lang="ts">
import { House, Package, PlusCircle, ShoppingBasket, Clock3, Settings, Leaf } from 'lucide-vue-next'
const links = [
  { to:'/', label:'Dashboard', icon:House },
  { to:'/inventory', label:'Inventory', icon:Package },
  { to:'/add', label:'Add purchase', icon:PlusCircle },
  { to:'/shopping', label:'Shopping list', icon:ShoppingBasket },
  { to:'/history', label:'History', icon:Clock3 },
  { to:'/settings', label:'Settings', icon:Settings },
]
</script>
<template>
  <aside class="sidebar">
    <div class="side-brand"><Leaf :size="19"/> Pantry menu</div>
    <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="side-link">
      <component :is="link.icon" :size="18"/><span>{{ link.label }}</span>
    </RouterLink>
    <div class="side-note"><span>🌱</span><p>Small steps make a fresher home.</p></div>
  </aside>
</template>
<style scoped>
.sidebar{position:fixed;top:100px;left:max(20px,calc((100vw - 1160px)/2 - 190px));width:170px;display:flex;flex-direction:column;gap:7px}.side-brand{display:flex;align-items:center;gap:8px;color:#52765a;font-size:12px;font-weight:800;margin:0 0 10px 10px}.side-link{display:flex;align-items:center;gap:10px;padding:12px 11px;border-radius:12px;color:#778176;font-size:13px;font-weight:600}.side-link.router-link-active{background:#e7eee2;color:#416448}.side-note{margin-top:25px;padding:14px;background:#f0eadc;border-radius:15px;color:#7b765f;font-size:12px}.side-note p{margin:8px 0 0}
@media(max-width:1100px){.sidebar{display:none}}
</style>
