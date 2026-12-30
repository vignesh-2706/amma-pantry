<script setup lang="ts">
defineProps<{ title:string }>()
defineEmits<{ close:[] }>()
</script>
<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <section class="modal-card card"><header><h2>{{ title }}</h2><button @click="$emit('close')">×</button></header><slot/></section>
  </div>
</template>
<style scoped>
.modal-backdrop{position:fixed;inset:0;z-index:40;background:#17251c66;display:grid;place-items:center;padding:18px}.modal-card{width:min(480px,100%);padding:22px}.modal-card header{display:flex;justify-content:space-between}.modal-card h2{margin:0}.modal-card header button{border:0;background:none;font-size:25px}
</style>
