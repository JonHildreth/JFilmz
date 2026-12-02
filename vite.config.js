import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'local-concierge-fn',
        configureServer(server) {
          server.middlewares.use('/.netlify/functions/concierge', async (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.end('Method Not Allowed')
              return
            }
            try {
              const chunks = []
              for await (const chunk of req) chunks.push(chunk)
              const body = JSON.parse(Buffer.concat(chunks).toString() || '{}')

              process.env.GROQ_API_KEY = process.env.GROQ_API_KEY || env.GROQ_API_KEY
              const { default: handler } = await import('./netlify/functions/concierge.js')

              const response = await handler(
                new Request('http://localhost/.netlify/functions/concierge', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(body),
                })
              )
              const text = await response.text()
              res.statusCode = response.status
              res.setHeader('Content-Type', 'application/json')
              res.end(text)
            } catch (err) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: err.message }))
            }
          })
        },
      },
    ],
    server: {
      proxy: {
        '/api/mdblist': {
          target: 'https://api.mdblist.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/mdblist/, ''),
        },
      },
    },
  }
})