import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import config from './src/firebase-config.json'

// Only these Firebase Web fields are meant to reach the browser bundle.
const publicFields = ['apiKey', 'authDomain', 'projectId', 'appId']
if (
  Object.keys(config).some((key) => !publicFields.includes(key)) ||
  Object.values(config).some((value) => typeof value !== 'string' || value.includes('PRIVATE KEY')) ||
  (config.apiKey && !/^AIza[0-9A-Za-z_-]{35}$/.test(config.apiKey))
) {
  throw new Error('Invalid Firebase Web config. Do not put private credentials in client files.')
}

export default defineConfig({
  plugins: [react()],
  base: '/earth-renew-vite/',
  server: {
    port: 3000,
    strictPort: true,
  },
})
