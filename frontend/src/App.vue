<script setup lang="ts">
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomNavigation from '@/components/layout/BottomNavigation.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
</script>
<template>
  <AppHeader/>
  <AppSidebar/>
  <RouterView/>
  <BottomNavigation/>
</template>
