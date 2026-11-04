import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base "./" so the built site works from any folder, GitHub Pages, Netlify or a USB stick (with HashRouter).
// deck.html is the presentation: it runs the real site inside itself, so both are built side by side.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    chunkSizeWarningLimit: 1100,
    rollupOptions: { input: { main: resolve(import.meta.dirname, "index.html"), deck: resolve(import.meta.dirname, "deck.html") } },
  },
});
