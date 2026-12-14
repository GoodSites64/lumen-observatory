import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Extra hostnames for the cloud preview are supplied per process, never committed.
const previewHosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)

// GitHub Pages serves project sites from /<repo>/. Production builds use that
// base; the dev server stays at / so local preview is straightforward.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/lumen-observatory/' : '/',
  plugins: [react()],
  server: previewHosts.length > 0 ? { allowedHosts: previewHosts } : undefined,
  preview: previewHosts.length > 0 ? { allowedHosts: previewHosts } : undefined,
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 900,
  },
}))
