import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/calculadora-v2/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
      },
      manifest: {
        id: "/calculadora-v2/",
        name: "Calculadora V2",
        short_name: "Calc V2",
        lang: "pt-BR",
        description: "Calculadora com histórico e suporte offline",
        theme_color: "#151719",
        background_color: "#151719",
        display: "standalone",
        scope: "/calculadora-v2/",
        start_url: "/calculadora-v2/",
        icons: [
          {
            src: "icon-v2-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "icon-v2-192.png",
            sizes: "192x192",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
