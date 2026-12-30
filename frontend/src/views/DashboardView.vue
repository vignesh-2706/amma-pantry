<script setup lang="ts">
import { useDashboardStore } from '@/stores/dashboard'
import SummaryCard from '@/components/dashboard/SummaryCard.vue'
import AttentionCard from '@/components/dashboard/AttentionCard.vue'
import RecentPurchases from '@/components/dashboard/RecentPurchases.vue'
const dashboard = useDashboardStore()
const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'
</script>
<template>
  <main class="page">
    <section class="welcome">
      <div><span class="eyebrow">A LITTLE CARE FOR YOUR HOME 🌿</span><h1>{{ greeting }}, Amma!</h1><p>Here's what is happening in your pantry today.</p></div>
      <RouterLink to="/add" class="btn btn-primary">＋ Add a purchase</RouterLink>
    </section>
    <section class="summary-grid">
      <SummaryCard label="Items available" :value="dashboard.totalItems" detail="Different items in your home" tone="green" icon="🧺"/>
      <SummaryCard label="Running low" :value="dashboard.lowStock" detail="May need replenishing" tone="orange" icon="🛒"/>
      <SummaryCard label="Use soon" :value="dashboard.useSoon" detail="Check freshness or expiry" tone="peach" icon="⏳"/>
      <SummaryCard label="Shopping list" :value="dashboard.pendingShopping" detail="Items waiting to be bought" tone="red" icon="📝"/>
    </section>
    <div class="content-grid">
      <section class="card panel"><div class="section-title"><h2>Needs your attention</h2><RouterLink to="/inventory" class="text-link">View inventory →</RouterLink></div><AttentionCard v-for="summary in dashboard.attentionItems.slice(0,5)" :key="summary.item.id" :summary="summary"/><p v-if="!dashboard.attentionItems.length" class="muted">Everything looks good. Lovely work!</p></section>
      <section class="card panel"><div class="section-title"><h2>Recently purchased</h2><RouterLink to="/history" class="text-link">See history →</RouterLink></div><RecentPurchases/></section>
    </div>
    <section class="tip-banner"><span>🌼</span><div><strong>A small kitchen tip</strong><p>Try using older vegetables before opening a new batch. First in, first out helps reduce waste.</p></div></section>
  </main>
</template>
<style scoped>
.welcome{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin:8px 0 26px}.eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#799077}.welcome h1{font-size:36px;margin:7px 0}.welcome p{margin:0;color:#899184;font-size:14px}.summary-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.content-grid{display:grid;grid-template-columns:1.2fr .8fr;gap:17px;margin-top:20px}.panel{padding:20px}.text-link{font-size:11px;color:#52765a;font-weight:700}.tip-banner{display:flex;align-items:center;gap:13px;margin-top:20px;padding:16px 19px;border-radius:17px;background:#f0eadc;color:#766e55}.tip-banner>span{font-size:26px}.tip-banner strong{font-size:13px}.tip-banner p{font-size:11px;margin:4px 0 0}
@media(max-width:900px){.summary-grid{grid-template-columns:repeat(2,1fr)}.content-grid{grid-template-columns:1fr}}
@media(max-width:600px){.welcome{align-items:flex-start;flex-direction:column}.welcome h1{font-size:30px}.welcome .btn{width:100%}.summary-grid{gap:9px}.panel{padding:15px}}
</style>
