import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Optimize build for production
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        },
      },
    },
    // Generate source maps for debugging
    sourcemap: false,
  },
  server: {
    // Development server optimizations
    port: 5173,
    host: true,
    open: true,
  },
  preview: {
    // Preview server optimizations
    port: 4173,
    host: true,
  },
  optimizeDeps: {
    // Optimize dependencies
    include: ['react', 'react-dom'],
  },
  define: {
    // Global definitions
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
  },
})
