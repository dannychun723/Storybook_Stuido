import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "fs";
const { version } = JSON.parse(readFileSync("./package.json", "utf-8")) as { version: string };

// Force Chrome regardless of system default or the shell used to start Vite
process.env.BROWSER = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  server: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 5177,
    open: true,
    // Proxy Nano Banana (Gemini) image calls so the browser hits same-origin and
    // Google's missing CORS headers don't block the request.
    proxy: {
      "/nb-api": {
        target: "https://generativelanguage.googleapis.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/nb-api/, ""),
        configure: (proxy) => {
          // Gemini is a server-side API — strip the browser Origin/Referer so
          // referrer-sensitive checks don't reject the proxied request.
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.removeHeader("origin");
            proxyReq.removeHeader("referer");
          });
        },
      },
    },
  },
});
