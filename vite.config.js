import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' supaya hasil build bisa ditaruh di subfolder mana pun (static hosting).
export default defineConfig({
  base: './',
  plugins: [react()],
})
