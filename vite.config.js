import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'; // Add this

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // build: {
  //   sourcemap: false, // prevent broken .map parsing
  // },
  // optimizeDeps: {
  //   esbuildOptions: {
  //     sourcemap: false,
  //   },
  // },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  server: {
    port: 3030,
  },
})
