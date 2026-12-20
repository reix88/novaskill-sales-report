import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' — относительные пути, чтобы сборка работала в подпапке GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react()],
})
