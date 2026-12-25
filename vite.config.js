import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxyConfig = {
  '/api/products': {
    target: 'https://dummyjson.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/products/, '/products'),
  },
  '/cdn-images': {
    target: 'https://cdn.dummyjson.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/cdn-images/, '/product-images'),
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: proxyConfig,
  },
  preview: {
    proxy: proxyConfig,
  },
});
