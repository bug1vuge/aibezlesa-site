import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Сайт публикуется на GitHub Pages по адресу /aibezlesa-site/. Для своего домена — BASE_PATH=/
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? "/aibezlesa-site/",
  build: { target: "es2022", assetsInlineLimit: 2048, chunkSizeWarningLimit: 600 },
});
