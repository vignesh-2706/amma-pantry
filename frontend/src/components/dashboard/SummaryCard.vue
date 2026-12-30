<script setup lang="ts">
defineProps<{ label:string; value:number|string; detail:string; tone:'green'|'orange'|'peach'|'red'; icon:string }>()
</script>
<template>
  <article class="summary-card card" :class="tone">
    <div class="summary-top"><span>{{ label }}</span><span class="summary-icon">{{ icon }}</span></div>
    <strong>{{ value }}</strong><small>{{ detail }}</small>
  </article>
</template>
<style scoped>
.summary-card{padding:18px 19px;min-height:128px}.summary-top{display:flex;justify-content:space-between;align-items:center;color:#6e796d;font-size:12px;font-weight:700}.summary-icon{font-size:20px}.summary-card strong{display:block;font-family:'Playfair Display',Georgia,serif;font-size:34px;margin:7px 0 1px}.summary-card small{font-size:11px;color:#899184}.green{background:#edf3e9}.orange{background:#fff3e5}.peach{background:#f8eee4}.red{background:#faece9}
</style>
