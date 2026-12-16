import { defineConfig } from 'vite';

// Site utilisateur GitHub Pages (aimen-bariout.github.io) : servi à la racine.
export default defineConfig({
  base: '/',
  build: { target: 'es2020' },
});
