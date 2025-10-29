import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  // CORRECCIÓN: El root es la carpeta client, no client/src
  root: './client',
  build: {
    outDir: '../dist',  // La carpeta dist estará en la raíz del proyecto
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "client/src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8081'
    }
  }
});