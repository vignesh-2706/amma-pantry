<script setup lang="ts">
import { Leaf, Bell } from 'lucide-vue-next'
</script>
<template>
  <header class="topbar">
    <RouterLink to="/" class="brand">
      <span class="brand-mark"><Leaf :size="22" /></span>
      <span><strong>Amma's Pantry</strong><small>A little less waste, a little more care.</small></span>
    </RouterLink>
    <div class="topbar-right"><span class="date-label">{{ new Date().toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' }) }}</span><span class="bell"><Bell :size="19" /></span></div>
  </header>
</template>
<style scoped>
.topbar{height:78px;padding:0 max(28px,calc((100vw - 1160px)/2 + 30px));display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e9e9df;background:rgba(255,254,250,.85);backdrop-filter:blur(12px)}
.brand{display:flex;align-items:center;gap:11px}.brand-mark{width:42px;height:42px;display:grid;place-items:center;background:#e5eddf;color:#52765a;border-radius:14px}.brand strong{display:block;font-family:'Playfair Display',Georgia,serif;font-size:19px}.brand small{display:block;color:#899184;font-size:11px;margin-top:2px}.topbar-right{display:flex;align-items:center;gap:18px;color:#788276}.date-label{font-size:13px}.bell{width:38px;height:38px;border-radius:50%;background:#f1f3eb;display:grid;place-items:center}
@media(max-width:760px){.topbar{height:68px;padding:0 16px}.date-label{display:none}}
</style>
