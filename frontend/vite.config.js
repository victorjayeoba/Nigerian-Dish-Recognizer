import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// /api goes to the FastAPI server, so the browser only ever talks to one origin (no CORS setup needed).
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,                       // also reachable from a phone on the same wifi
    proxy: { "/api": "http://localhost:8000" },
  },
});
