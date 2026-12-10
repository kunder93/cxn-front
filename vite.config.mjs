import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import fs from 'node:fs'
import path from 'node:path'

const srcDir = path.resolve(import.meta.dirname, 'src')

const srcAliases = Object.fromEntries(
    fs
        .readdirSync(srcDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((dir) => [dir.name, path.join(srcDir, dir.name)])
)

export default defineConfig({
    plugins: [react(), svgr()],
    resolve: {
        alias: {
            '@': srcDir,
            ...srcAliases
        }
    },
    css: {
        preprocessorOptions: {
            scss: {
                quietDeps: true,
                silenceDeprecations: ['import', 'if-function', 'global-builtin', 'color-functions']
            }
        }
    },
    server: {
        port: 3000,
        host: true
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
        chunkSizeWarningLimit: 1500
    }
})