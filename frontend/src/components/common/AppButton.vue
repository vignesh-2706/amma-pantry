<script setup lang="ts">
withDefaults(defineProps<{ variant?:'primary'|'soft'|'plain'; type?:'button'|'submit'; disabled?:boolean }>(),{variant:'primary',type:'button',disabled:false})
</script>
<template><button class="btn" :class="`btn-${variant}`" :type="type" :disabled="disabled"><slot/></button></template>
