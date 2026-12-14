import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { PROJECT_STATION_ROUTES, STATION_ROUTES } from './src/utils/stationRoutes.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'station-route-entry-pages',
      apply: 'build',
      async writeBundle({ dir }) {
        // Direct links work on static hosts without domain-specific rewrites.
        const paths = [...Object.values(STATION_ROUTES), ...PROJECT_STATION_ROUTES].map(({ path }) => path)
        paths.push('/platform')
        await Promise.all(paths.map(async (path) => {
          const routeDirectory = resolve(dir, path.slice(1))
          await mkdir(routeDirectory, { recursive: true })
          await copyFile(resolve(dir, 'index.html'), resolve(routeDirectory, 'index.html'))
        }))
      },
    },
  ],
  server: { port: 4000, strictPort: true },
  preview: { port: 4000, strictPort: true },
})
