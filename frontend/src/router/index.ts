
import {
  createRouter,
  createWebHashHistory
} from 'vue-router'

import DashboardView from '@/views/DashboardView.vue'
import InventoryView from '@/views/InventoryView.vue'
import AddPurchaseView from '@/views/AddPurchaseView.vue'
import ShoppingListView from '@/views/ShoppingListView.vue'
import HistoryView from '@/views/HistoryView.vue'
import SettingsView from '@/views/SettingsView.vue'
import LoginView from '@/views/LoginView.vue'

import {
  getSessionToken,
  validateSession
} from '@/services/api'

export const router = createRouter({
  history: createWebHashHistory(),

  routes: [
    {
      path: '/login',
      component: LoginView
    },
    {
      path: '/',
      component: DashboardView
    },
    {
      path: '/inventory',
      component: InventoryView
    },
    {
      path: '/add',
      component: AddPurchaseView
    },
    {
      path: '/shopping',
      component: ShoppingListView
    },
    {
      path: '/history',
      component: HistoryView
    },
    {
      path: '/settings',
      component: SettingsView
    }
  ],

  scrollBehavior: () => ({ top: 0 })
})

let validatedToken: string | null = null

router.beforeEach(async (to) => {
  const token = getSessionToken()

  if (!token) {
    validatedToken = null

    if (to.path !== '/login') {
      return '/login'
    }

    return true
  }

  if (validatedToken !== token) {
    const valid = await validateSession()

    if (!valid) {
      validatedToken = null
      return '/login'
    }

    validatedToken = token
  }

  if (to.path === '/login') {
    return '/'
  }

  return true
})
