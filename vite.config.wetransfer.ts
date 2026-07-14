import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

/*
  One-off build for sharing a static zip (WeTransfer, email, etc). Relative
  base so index.html works from a double-click / file:// with no server —
  the real deploy config (vite.config.marketing.ts) stays untouched.
*/
export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist-wetransfer",
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, "marketing-preview.html"),
    },
  },
});
