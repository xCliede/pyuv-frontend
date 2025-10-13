import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const frontendRoot = path.resolve(projectRoot, "frontend");

export default defineConfig({
    root: frontendRoot,
    envDir: projectRoot,
    publicDir: path.resolve(frontendRoot, "public"),
    build: {
        outDir: path.resolve(frontendRoot, "dist"),
        emptyOutDir: true,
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
    resolve: {
        alias: {
            react: "preact/compat",
            "react-dom": "preact/compat",
            "react-dom/test-utils": "preact/test-utils",
            "react/jsx-runtime": "preact/jsx-runtime",
            "@api": path.resolve(frontendRoot, "src/api"),
            "@components": path.resolve(frontendRoot, "src/components"),
            "@hooks": path.resolve(frontendRoot, "src/hooks"),
            "@lib": path.resolve(frontendRoot, "src/lib"),
            "@pages": path.resolve(frontendRoot, "src/pages"),
            "@ui": path.resolve(frontendRoot, "src/ui"),
            "@app": path.resolve(frontendRoot, "src"),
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
        },
    },
});
