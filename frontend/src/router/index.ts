import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardView from '@/views/DashboardView.vue'
import InventoryView from '@/views/InventoryView.vue'
import AddPurchaseView from '@/views/AddPurchaseView.vue'
import ShoppingListView from '@/views/ShoppingListView.vue'
import HistoryView from '@/views/HistoryView.vue'
import SettingsView from '@/views/SettingsView.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path:'/', component:DashboardView },
    { path:'/inventory', component:InventoryView },
    { path:'/add', component:AddPurchaseView },
    { path:'/shopping', component:ShoppingListView },
    { path:'/history', component:HistoryView },
    { path:'/settings', component:SettingsView },
  ],
  scrollBehavior:()=>({top:0}),
})
