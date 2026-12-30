import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Tailwind CSS v4 is applied through PostCSS (see postcss.config.mjs).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 700,
  },
});
