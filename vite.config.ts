import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
let motion = false
try { require.resolve('framer-motion'); motion = true } catch { }
export default defineConfig({ plugins: [react(), tailwind()], define: { __MOTION_AVAILABLE__: JSON.stringify(motion) }, resolve: { alias: motion ? {} : { 'framer-motion': '/src/native-motion.tsx' } } })
