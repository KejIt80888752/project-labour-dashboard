import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://<user>.github.io/project-labour-dashboard/ ; build output goes to docs/ for GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: '/project-labour-dashboard/',
  build: { outDir: 'docs', emptyOutDir: true },
})
