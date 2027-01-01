import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import { APP_NAME } from './src/app-info'

const ui = resolve(__dirname, '../ui')

export default defineConfig({
  main: {
    build: { rolldownOptions: { input: resolve(__dirname, 'src/main.ts') } },
  },
  preload: {
    build: { rolldownOptions: { input: resolve(__dirname, 'src/preload.ts') } },
  },
  renderer: {
    root: ui,
    build: {
      outDir: resolve(__dirname, 'out/renderer'),
      rolldownOptions: { input: resolve(ui, 'index.html') },
    },
    plugins: [
      react(),
      {
        // The page title comes from APP_NAME, so the name is not repeated in the HTML.
        name: 'app-title',
        transformIndexHtml: () => [{ tag: 'title', children: APP_NAME, injectTo: 'head' }],
      },
    ],
  },
})
