import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Rutas relativas: dist/ funciona en cualquier carpeta del hosting
  base: "./",
  plugins: [react()],
  server: { port: 5173 },
  preview: { port: 5173 },
  // Three.js pesa más que el aviso por defecto y se carga aparte
  // El minificador de CSS reordena `font` y cambia el ancho de los precios: se deja apagado
  build: { chunkSizeWarningLimit: 700, cssMinify: false },
});
