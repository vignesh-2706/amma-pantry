<script setup lang="ts">
defineProps<{ title:string; message:string }>()
</script>
<template><div class="empty-state"><div style="font-size:34px;margin-bottom:10px">🌱</div><strong>{{ title }}</strong><p style="margin:7px 0 0">{{ message }}</p><slot/></div></template>
