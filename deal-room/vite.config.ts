import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  // The Skills and Plugins pages read files from the repository root.
  server: { fs: { allow: ['..'] } },
});
