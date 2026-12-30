import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// Use the root path locally and the repository sub-path on GitHub Pages.
const base = process.env.GITHUB_ACTIONS ? '/amma-pantry/' : '/'

export default defineConfig({
  plugins: [vue()],
  base: '/amma-pantry/',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
