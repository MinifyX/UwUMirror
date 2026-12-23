import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Tauri drives the dev server, so the port is fixed and failures must be loud:
// silently moving to 1421 would leave the app pointing at nothing.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    // The wordmark's symbol comes from brand/ at the repo root.
    fs: { allow: ['../..'] },
    watch: {
      ignored: ['**/src-tauri/**', '**/target/**'],
    },
  },
  build: {
    target: 'chrome110',
    // Fonts and pictures as files, never data: URLs (the package's CSP rule).
    assetsInlineLimit: 0,
    // Source maps would be packed into the release binary for nothing: the
    // source is public anyway, and dev builds have them regardless.
    sourcemap: false,
  },
});
