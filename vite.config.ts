import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/caitlynlee/',
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
  build: {
    cssMinify: false,
  },
})
