/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// ARTIFACT_PREVIEW=1 は claude.ai のプレビュー用ビルド（相対パス・Service Worker なし）
const isPreview = process.env.ARTIFACT_PREVIEW === '1';
const base = isPreview ? './' : '/task-app/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      disable: isPreview,
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'favicon.svg'],
      manifest: {
        name: 'タスク管理',
        short_name: 'タスク',
        description: 'プライベートと仕事のタスクを管理するアプリ',
        lang: 'ja',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#f5f6f8',
        theme_color: '#2563eb',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
      },
    }),
  ],
  build: isPreview ? { outDir: 'dist-preview' } : undefined,
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
  },
});
