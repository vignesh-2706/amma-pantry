
<script setup lang="ts">
import { useInventoryStore } from '@/stores/inventory'

const store = useInventoryStore()

function exportCsv() {
  const rows = [
    ['Item', 'Category', 'Quantity', 'Unit', 'Storage', 'Status'],
    ...store.summaries.map(s => [
      s.item.name,
      s.item.category,
      String(s.quantity),
      s.item.unit,
      s.item.storage,
      s.status,
    ]),
  ]

  const csv = rows
    .map(row =>
      row.map(value => `"${value.replaceAll('"', '""')}"`).join(',')
    )
    .join('\n')

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'amma-pantry-inventory.csv'
  link.click()

  URL.revokeObjectURL(url)
}
</script>

<template>
  <main class="page">
    <div class="page-heading">
      <div>
        <h1>Settings</h1>
        <p>Keep your pantry experience comfortable.</p>
      </div>
    </div>

    <section class="card setting-card">
      <div class="setting-icon">🌿</div>
      <div>
        <h2>Amma's Pantry</h2>
        <p class="muted">Your household pantry management app.</p>
      </div>
    </section>

    <section class="card setting-card">
      <div>
        <h3>Export inventory</h3>
        <p class="muted">
          Download the current stock summary as a CSV file
          that can be opened in Excel.
        </p>
      </div>

      <button class="btn btn-soft" @click="exportCsv">
        ↓ Export CSV
      </button>
    </section>

    <section class="card setting-card">
      <div class="setting-icon">☁️</div>
      <div>
        <h3>Cloud database</h3>
        <p class="muted">
          Inventory data is loaded from your Cloudflare D1
          database through the Worker API.
        </p>
      </div>
    </section>

    <p class="footnote">
      Shopping list data is currently stored locally in this browser.
      Cloud backup and multi-device sync for the shopping list
      will be added in a later milestone.
    </p>
  </main>
</template>

<style scoped>
.setting-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px;
  margin-bottom: 14px;
}

.setting-icon {
  font-size: 25px;
}

.setting-card h2,
.setting-card h3 {
  margin: 0 0 5px;
  font-size: 17px;
}

.setting-card p {
  font-size: 12px;
  margin: 0;
  line-height: 1.5;
}

.setting-card > div:nth-child(2) {
  flex: 1;
}

.footnote {
  font-size: 11px;
  color: #8c8e82;
  margin-top: 20px;
}

@media (max-width: 560px) {
  .setting-card {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
