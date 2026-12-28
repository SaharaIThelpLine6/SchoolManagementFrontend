import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import { visualizer } from "rollup-plugin-visualizer";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
/* npm run build = মেইন (dist), npm run build:test = টেস্ট (dist-test)।
   সাইট আর server না মিললে build থেমে যায়, যাতে মেইন সাইট টেস্ট server-এ বা উল্টোটা না যায়। */
const checkSite = (mode) => {
  const env = loadEnv(mode, ".", "VITE_");
  const site = env.VITE_SITE === "test" ? "test" : "main";
  const server = env.VITE_SERVER_URL || "";
  const wrong = site === "main" ? /testbd|localhost|192\.168\./.test(server) : /\/\/server\.qmmsoft\.com/.test(server);
  if (!server || wrong) {
    throw new Error(`Build stopped: site = ${site.toUpperCase()}, but VITE_SERVER_URL = "${server}". Fix the .env file, or use "npm run build:test" for the test site.`);
  }
  console.log(`\n=== ${site.toUpperCase()} SITE build | server: ${server} | folder: ${site === "test" ? "dist-test" : "dist"} ===\n`);
  return site;
};

export default defineConfig(({ command, mode }) => ({
  plugins: [
    react(),

    visualizer({
      filename: "bundle-analysis.html",
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),

    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Qmmsoft - মাদ্রাসা ম্যানেজমেন্ট",
        short_name: "Qmmsoft",
        description: "School Management System",

        theme_color: "#1f2937",
        background_color: "#ffffff",

        display: "standalone",
        start_url: "/dashboard",
        scope: "/dashboard",

        icons: [
          {
            src: "/maskable_icon_x48.png",
            sizes: "48x48",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x72.png",
            sizes: "72x72",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x96.png",
            sizes: "96x96",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x128.png",
            sizes: "128x128",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x384.png",
            sizes: "384x384",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable_icon_x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "/maskable_icon_x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],

        screenshots: [
          {
            src: "/maskable_icon_x192.png",
            sizes: "192x192",
            type: "image/png",
            form_factor: "narrow",
          },
          {
            src: "/maskable_icon_x512.png",
            sizes: "512x512",
            type: "image/png",
            form_factor: "wide",
          },
        ],
      },

      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff,woff2}",
        ],
      },
    }),
  ],

  server: {
    host: true,
    port: 8000,
  },

  optimizeDeps: {
    include: ["xlsx"],
  },

  build: {
    outDir: command === "build" && checkSite(mode) === "test" ? "dist-test" : "dist",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            return id
              .toString()
              .split("node_modules/")[1]
              .split("/")[0]
              .toString();
          }
        },
      },
    },
  },
}));
