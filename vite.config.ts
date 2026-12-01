import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from /<repository-name>/, so every asset
  // URL in the built app must start with this path.
  base: '/vessel-tracker/',
  plugins: [vue(), tailwindcss()],
})
