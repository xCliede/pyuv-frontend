import { defineConfig } from "vite";

export default defineConfig({
  build: {
    sourcemap: false,
    target: "es2018",
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        // Put all modules into one chunk
        manualChunks: () => "everything",
        // Single output filename for the entry/chunk
        entryFileNames: "bundle.js",
        chunkFileNames: "bundle.js",
        // Keep assets (images/font files) under assets/ with original extension
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/images": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    }
  }
});
