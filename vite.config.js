import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Set base to '/subpath/' if you host the app under a subfolder of your portfolio.
export default defineConfig({
  plugins: [react()],
  base: './',
});
