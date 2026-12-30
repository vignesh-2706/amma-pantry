
<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useDashboardStore } from '@/stores/dashboard'
import { useInventoryStore } from '@/stores/inventory'

import SummaryCard from '@/components/dashboard/SummaryCard.vue'
import AttentionCard from '@/components/dashboard/AttentionCard.vue'
import RecentPurchases from '@/components/dashboard/RecentPurchases.vue'

const dashboard = useDashboardStore()
const inventory = useInventoryStore()

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
})

const outOfStock = computed(
  () => inventory.summaries.filter(s => s.status === 'Out of stock').length
)

const lowStockOnly = computed(
  () => inventory.summaries.filter(s => s.status === 'Low stock').length
)

const lowStockItems = computed(() =>
  inventory.summaries.filter(summary =>
    summary.status === 'Low stock' || summary.status === 'Out of stock'
  )
)

const freshnessItems = computed(() =>
  inventory.summaries.filter(summary =>
    summary.status === 'Use soon' || summary.status === 'Expired'
  )
)

async function refreshDashboard() {
  try {
    await inventory.refresh()
  } catch {
    // The store exposes the failure through inventory.error for the page.
  }
}

onMounted(() => {
  if (!inventory.initialized && !inventory.loading) {
    void refreshDashboard()
  }
})
</script>

<template>
  <main class="page">
    <section class="welcome">
      <div>
        <span class="eyebrow">A LITTLE CARE FOR YOUR HOME 🌿</span>
        <h1>{{ greeting }}, Amma!</h1>
        <p>Here's what is happening in your pantry today.</p>
      </div>

      <div class="quick-actions">
        <RouterLink to="/add" class="btn btn-primary">
          ＋ Add a purchase
        </RouterLink>
        <RouterLink to="/shopping" class="btn btn-soft">
          📝 Open shopping list
        </RouterLink>
      </div>
    </section>

    <section v-if="inventory.loading && !inventory.initialized" class="card loading-card" role="status" aria-live="polite">
      <span class="loading-spinner" aria-hidden="true"></span>
      <div><strong>Opening your pantry...</strong><p>Just a moment while we gather everything.</p></div>
    </section>

    <section v-else-if="inventory.error && !inventory.initialized" class="card error-card" role="alert">
      <div><strong>We couldn't load your pantry.</strong><p>{{ inventory.error }}</p></div>
      <button class="btn btn-primary" :disabled="inventory.loading" @click="refreshDashboard">
        {{ inventory.loading ? 'Trying again...' : 'Try again' }}
      </button>
    </section>

    <template v-else>
      <section class="summary-grid">
        <SummaryCard
          label="Items available"
          :value="dashboard.totalItems"
          detail="Different items in your home"
          tone="green"
          icon="🧺"
        />

        <SummaryCard
          label="Running low"
          :value="lowStockOnly"
          detail="May need replenishing"
          tone="orange"
          icon="🛒"
        />

        <SummaryCard
          label="Use soon"
          :value="dashboard.useSoon"
          detail="Check freshness or expiry"
          tone="peach"
          icon="⏳"
        />

        <SummaryCard
          label="Shopping list"
          :value="dashboard.pendingShopping"
          detail="Items waiting to be bought"
          tone="red"
          icon="📝"
        />

        <SummaryCard
          label="Out of stock"
          :value="outOfStock"
          detail="Items that need replenishing"
          tone="red"
          icon="📦"
        />
      </section>

      <section v-if="inventory.error" class="card error-card stale-error" role="alert">
        <div><strong>Some pantry details may be out of date.</strong><p>{{ inventory.error }}</p></div>
        <button class="btn btn-soft" :disabled="inventory.loading" @click="refreshDashboard">
          {{ inventory.loading ? 'Refreshing...' : 'Refresh' }}
        </button>
      </section>

      <section class="dashboard-columns">
        <div class="attention-panels">
          <div class="card dashboard-panel">
            <div class="panel-heading">
              <div>
                <h2>Running low</h2>
                <p>Items to consider adding to your next shop.</p>
              </div>
              <RouterLink to="/inventory">Inventory</RouterLink>
            </div>
            <div v-if="lowStockItems.length">
              <AttentionCard
                v-for="summary in lowStockItems"
                :key="summary.item.id"
                :summary="summary"
              />
            </div>
            <div v-else class="muted empty-message">
              Your pantry has no low-stock items right now.
            </div>
          </div>

          <div class="card dashboard-panel">
            <div class="panel-heading">
              <div>
                <h2>Freshness &amp; expiry</h2>
                <p>Check these items when you plan a meal.</p>
              </div>
              <RouterLink to="/inventory">Inventory</RouterLink>
            </div>
            <div v-if="freshnessItems.length">
              <AttentionCard
                v-for="summary in freshnessItems"
                :key="summary.item.id"
                :summary="summary"
              />
            </div>
            <div v-else class="muted empty-message">
              Nothing needs a freshness check today.
            </div>
          </div>
        </div>

        <div class="card dashboard-panel">
          <div class="panel-heading">
            <div>
              <h2>Recent purchases</h2>
              <p>Your latest pantry additions.</p>
            </div>
            <RouterLink to="/history">View history</RouterLink>
          </div>

          <RecentPurchases />
        </div>
      </section>

      <div class="refresh-row">
        <button
          class="btn btn-soft"
          :disabled="inventory.loading"
          @click="refreshDashboard"
        >
          {{ inventory.loading ? 'Refreshing...' : '↻ Refresh dashboard' }}
        </button>
      </div>
    </template>
  </main>
</template>

<style scoped>
.welcome {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 24px;
}

.welcome h1 {
  margin: 0 0 6px;
  font-size: clamp(28px, 4vw, 38px);
}

.welcome p {
  margin: 0;
  color: var(--color-muted);
}

.loading-card,
.error-card {
  padding: 20px;
  margin: 18px 0;
}

.loading-card {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #536052;
}

.loading-card p,
.error-card p {
  margin: 5px 0 0;
  color: #899184;
  font-size: 13px;
}

.loading-spinner {
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  border: 3px solid #e4ebdf;
  border-top-color: #52765a;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-card {
  color: #a33c32;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.stale-error {
  margin-top: 20px;
}

.dashboard-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 22px;
}

.attention-panels {
  display: grid;
  gap: 18px;
  min-width: 0;
}

.dashboard-panel {
  padding: 20px;
  min-width: 0;
}

.panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.panel-heading h2 {
  font-size: 17px;
  margin: 0 0 4px;
}

.panel-heading p {
  font-size: 11px;
  color: #899184;
  margin: 0;
}

.panel-heading a {
  color: #52765a;
  font-size: 12px;
  text-decoration: none;
  font-weight: 600;
}

.empty-message {
  padding: 20px 0;
  font-size: 13px;
}

.refresh-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
}

.quick-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

@media (max-width: 760px) {
  .dashboard-columns {
    grid-template-columns: 1fr;
  }

  .welcome {
    display: grid;
    align-items: stretch;
    gap: 18px;
  }

  .quick-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick-actions .btn {
    padding: 12px 10px;
    font-size: 12px;
  }

  .error-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .error-card .btn {
    width: 100%;
  }

  .refresh-row .btn {
    width: 100%;
  }
}
</style>
