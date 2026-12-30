<script setup lang="ts">
defineProps<{ modelValue:string }>()
defineEmits<{ 'update:modelValue':[value:string] }>()
const categories = ['All','Vegetables','Fruits','Groceries','Dairy','Snacks','Cosmetics','Cleaning','Others']
</script>
<template>
  <div class="filters"><button v-for="category in categories" :key="category" class="filter" :class="{active:modelValue===category}" @click="$emit('update:modelValue',category)">{{ category }}</button></div>
</template>
<style scoped>
.filters{display:flex;gap:8px;overflow-x:auto;padding:2px 0 12px;scrollbar-width:thin}.filter{white-space:nowrap;border:1px solid #e4e8df;border-radius:99px;background:#fffefa;color:#748071;padding:9px 14px;font-size:12px;font-weight:700}.filter.active{background:#52765a;border-color:#52765a;color:#fff}
</style>
