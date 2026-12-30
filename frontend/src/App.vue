
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AppHeader from '@/components/layout/AppHeader.vue'
import BottomNavigation from '@/components/layout/BottomNavigation.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'

import { useInventoryStore } from '@/stores/inventory'
import { getSessionToken } from '@/services/api'

const inventory = useInventoryStore()
const route = useRoute()
const router = useRouter()

const isLoginPage = computed(() => route.path === '/login')

async function refreshAfterLogin() {
  if (getSessionToken() && !isLoginPage.value && !inventory.loading) {
    try {
      await inventory.refresh()
    } catch (error) {
      console.error('Inventory loading failed:', error)
    }
  }
}

function handleSessionExpired() {
  if (route.path !== '/login') {
    void router.replace('/login')
  }
}

watch(isLoginPage, (loginPage, wasLoginPage) => {
  if (wasLoginPage && !loginPage) {
    void refreshAfterLogin()
  }
})

onMounted(() => {
  window.addEventListener('amma-pantry-session-expired', handleSessionExpired)
  void refreshAfterLogin()
})

onBeforeUnmount(() => {
  window.removeEventListener('amma-pantry-session-expired', handleSessionExpired)
})
</script>

<template>
  <template v-if="!isLoginPage">
    <AppHeader />
    <AppSidebar />
  </template>

  <RouterView />

  <BottomNavigation v-if="!isLoginPage" />
</template>
