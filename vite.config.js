import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "RIKYPEE FILM STUDIO",
        short_name: "RIKYPEE FILM",
        description: "Mobile-first cinematic film production workspace",
        theme_color: "#100d18",
        background_color: "#100d18",
        display: "standalone",
        orientation: "portrait",
        icons: [
          { src: "icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
          { src: "icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" }
        ]
      }
    })
  ]
});