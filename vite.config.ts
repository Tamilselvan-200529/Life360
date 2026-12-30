import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {fileURLToPath} from 'node:url'
export default defineConfig({plugins:[react()],build:{rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/@supabase/'))return 'supabase';if(id.includes('/node_modules/framer-motion/')||id.includes('/node_modules/motion-'))return 'motion'}}}},resolve:{alias:{'@platform': fileURLToPath(new URL('./src/platform.tsx',import.meta.url))}}})
