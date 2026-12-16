import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One self-contained index.html (JS and CSS inlined). Images stay as files in
// ../media and the 3D site lives in ../demo, both next to the built page.
export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), viteSingleFile()],
  build: { outDir: 'dist', emptyOutDir: true },
})
