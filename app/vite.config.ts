import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base "./" so the built site works from any folder, GitHub Pages, Netlify or a USB stick (with HashRouter).
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { chunkSizeWarningLimit: 1100 },
});
