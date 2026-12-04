import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'node:path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-three', test: /node_modules[\\/](three|@react-three|@monogrid|troika|three-stdlib|maath|camera-controls)/ },
            { name: 'vendor-motion', test: /node_modules[\\/](gsap|@gsap|motion|framer-motion)/ },
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|radix-ui|@radix-ui|zustand|lucide-react)/ },
            { name: 'content-languages', test: /src[\\/]content[\\/]languages[\\/]/ },
            { name: 'content-roadmaps', test: /src[\\/]content[\\/]roadmaps[\\/]/ },
            { name: 'content-catalog', test: /src[\\/]content[\\/](books|certifications|media|repos|linux[\\/]distros)/ },
            { name: 'feature-coa', test: /src[\\/]features[\\/]coa[\\/]/ },
          ],
        },
      },
    },
  },
})
