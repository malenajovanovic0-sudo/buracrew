import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { viteSingleFile } from "vite-plugin-singlefile";

// Standalone build of ONLY the marketing site into one self-contained HTML file.
// Does not touch Sofia's app config (vite.config.ts).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    outDir: "dist-marketing",
    assetsInlineLimit: 100 * 1024 * 1024, // inline everything, incl. the mp4 videos
    rollupOptions: {
      input: path.resolve(__dirname, "marketing-preview.html"),
    },
  },
});
