import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Any request starting with /api is forwarded to our Node backend.
    // This avoids CORS problems during development.
    proxy: {
      "/api": "http://localhost:5050",
    },
  },
  build: {
    // PDF.js is a large library (~1 MB). That is expected, so raise the warning limit.
    chunkSizeWarningLimit: 1200,
  },
});
