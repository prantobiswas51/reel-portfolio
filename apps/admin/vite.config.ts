import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Reads only PORT from the root .env, so the proxy follows the API's port.
  const { PORT = '4000' } = loadEnv(mode, '../../', 'PORT')
  const api = `http://localhost:${PORT}`

  return {
    base: '/admin/',
    plugins: [react(), tailwindcss()],
    server: { port: 5181, strictPort: true, proxy: { '/api': api, '/uploads': api } },
  }
})
