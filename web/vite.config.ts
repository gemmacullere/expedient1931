import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Camins relatius ("./"): amb HashRouter el web funciona sigui quin sigui el nom del
// repositori o el subcamí de GitHub Pages. VITE_BASE permet forçar-ne un d'absolut.
export default defineConfig({
  base: process.env.VITE_BASE || "./",
  plugins: [react(), tailwindcss()],
  build: { sourcemap: false, chunkSizeWarningLimit: 1500 },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
} as never);
