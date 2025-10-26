import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { copyFileSync, existsSync } from 'fs'

// Plugin to copy manifest.json and other assets
const copyManifestPlugin = () => {
  return {
    name: 'copy-manifest',
    writeBundle() {
      // Copy manifest.json
      if (existsSync('manifest.json')) {
        copyFileSync('manifest.json', 'dist/manifest.json')
        console.log('✓ manifest.json copied to dist/')
      }
      
      // Copy icon if exists
      if (existsSync('icon128.png')) {
        copyFileSync('icon128.png', 'dist/icon128.png')
        console.log('✓ icon128.png copied to dist/')
      }
      
      // Copy icon.svg if exists
      if (existsSync('icon.svg')) {
        copyFileSync('icon.svg', 'dist/icon.svg')
        console.log('✓ icon.svg copied to dist/')
      }
      
      // Copy new.png if exists
      if (existsSync('new.png')) {
        copyFileSync('new.png', 'dist/new.png')
        console.log('✓ new.png copied to dist/')
      }
    }
  }
}

export default defineConfig({
  plugins: [react(), copyManifestPlugin()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        sidepanel: resolve(__dirname, 'sidepanel/index.html'),
        background: resolve(__dirname, 'src/background.ts'),
        contentScript: resolve(__dirname, 'src/contentScript.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'sidepanel') {
            return 'sidepanel/[name].js'
          }
          return 'src/[name].js'
        },
        chunkFileNames: 'sidepanel/[name].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.html')) {
            return 'sidepanel/[name][extname]'
          }
          return '[name][extname]'
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
})
