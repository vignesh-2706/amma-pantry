<script setup lang="ts">
import { House, Package, PlusCircle, ShoppingBasket, Clock3 } from 'lucide-vue-next'
const links = [
  { to:'/', label:'Home', icon:House },
  { to:'/inventory', label:'Inventory', icon:Package },
  { to:'/add', label:'Add', icon:PlusCircle, primary:true },
  { to:'/shopping', label:'Shopping', icon:ShoppingBasket },
  { to:'/history', label:'History', icon:Clock3 },
]
</script>
<template>
  <nav class="mobile-nav">
    <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link" :class="{ primary:link.primary }">
      <component :is="link.icon" :size="link.primary ? 25 : 20" />
      <span>{{ link.label }}</span>
    </RouterLink>
  </nav>
</template>
<style scoped>
.mobile-nav{position:fixed;z-index:20;bottom:0;left:0;right:0;display:flex;justify-content:space-around;align-items:center;padding:8px 6px max(9px,env(safe-area-inset-bottom));background:rgba(255,254,250,.96);border-top:1px solid #e6e8df;backdrop-filter:blur(12px)}.nav-link{min-width:54px;display:flex;flex-direction:column;align-items:center;gap:3px;color:#879084;font-size:10px;font-weight:700;padding:4px}.nav-link.router-link-active{color:#52765a}.nav-link.primary{color:#52765a}.nav-link.primary svg{background:#e4eddf;border-radius:50%;padding:4px;width:36px;height:36px}
</style>
