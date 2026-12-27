import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Rutas relativas: dist/ funciona en cualquier carpeta del hosting
  base: "./",
  plugins: [react()],
  server: { port: 5176 },
  preview: { port: 5176 },
  build: { cssMinify: false },
});
