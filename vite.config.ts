import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' || warning.message?.includes('"use client"')) {
          return;
        }
        warn(warning);
      },
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
            return 'vendor-react';
          }
          if (id.includes('@monaco-editor') || id.includes('monaco-editor')) {
            return 'vendor-monaco';
          }
          if (id.includes('recharts') || id.includes('d3-') || id.includes('victory-vendor')) {
            return 'vendor-charts';
          }
          if (id.includes('@xyflow')) {
            return 'vendor-xyflow';
          }
          if (id.includes('jspdf')) {
            return 'vendor-pdf';
          }
          if (id.includes('/xlsx/')) {
            return 'vendor-xlsx';
          }
          if (id.includes('@faker-js')) {
            return 'vendor-faker';
          }
          if (id.includes('sql.js') || id.includes('mdb-reader')) {
            return 'vendor-db-wasm';
          }
          if (id.includes('jszip')) {
            return 'vendor-zip';
          }
          if (id.includes('lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('react-markdown') || id.includes('remark-') || id.includes('micromark') || id.includes('mdast') || id.includes('hast') || id.includes('unified')) {
            return 'vendor-markdown';
          }
          if (id.includes('i18next')) {
            return 'vendor-i18n';
          }
          if (id.includes('jsbarcode') || id.includes('qrcode')) {
            return 'vendor-barcodes';
          }
          return undefined;
        }
      }
    }
  }
});
