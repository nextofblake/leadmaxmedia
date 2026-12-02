import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: { host: '127.0.0.1', port: 8081, strictPort: true },
  build: {
    sourcemap: false, // Disable source maps in production for better performance
    cssCodeSplit: true, // Extract CSS to separate files for better caching
  },
})
