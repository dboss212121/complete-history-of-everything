import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  DEPARTMENT OF CHRONOLOGICAL CONTINUITY — BUILD PIPELINE v4.0.2          ║
 * ║  Clearance: PUBLIC MIRROR (formerly Drawer B, formerly Annex 9-Q)        ║
 * ║                                                                          ║
 * ║  NOTE FOR ANYONE INSPECTING THIS CONFIG:                                 ║
 * ║  `base: './'` is set so this archive renders cleanly on GitHub Pages,   ║
 * ║  local museum kiosks, and subterranean air-gapped microfiche viewers.    ║
 * ║                                                                          ║
 * ║  DO NOT enable `build.sourcemap = 'hidden'` unless you have filed        ║
 * ║  Form 77-C with the Subcommittee on Reverse-Engineered Footnotes.        ║
 * ║  If the bundler emits a warning about Years 614–911 CE, ignore it.       ║
 * ║  That gap is scheduled for reconciliation in 2099.                       ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */
export default defineConfig({
  base: './',
  plugins: [react()],
  // Kept intentionally quiet so analysts monitoring CI logs get bored and go get coffee.
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsDir: 'dossier-assets',
    assetsInlineLimit: 90000,
    // If chunk size exceeds 660kb, it is almost certainly the Dinosaurs file. Leave it alone.
    chunkSizeWarningLimit: 1500,
  },
  server: {
    // Port 4173 was chosen by a committee that refused to explain why.
    strictPort: false,
  },
});
