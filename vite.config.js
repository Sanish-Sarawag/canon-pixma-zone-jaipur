import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// NOTE: do NOT add a `manualChunks` group for three / @react-three/*.
// Rollup pulls every dependency of a manual chunk into that chunk too — React
// and react-dom then end up inside the ~800 KB WebGL chunk, the entry bundle
// imports it on first paint, and every route downloads/parses the 3D runtime
// before it can render. With Vite's default chunking the 3D code stays in the
// lazy chunks created by the dynamic imports (PrinterStage, MobileHero3D,
// InkBottles3D) and the entry bundle stays React + router only.
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
  },
})
