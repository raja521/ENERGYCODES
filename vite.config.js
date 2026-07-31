import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Relative base so the production build works when served from a
   sub-directory such as http://localhost/EnergyCodes/dist/ under MAMP. */
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', emptyOutDir: true }
});
