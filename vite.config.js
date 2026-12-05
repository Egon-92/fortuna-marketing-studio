import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Built pages live at fortuna-492804.web.app/studio/ inside Fortuna OS. Do not change "base".
export default defineConfig({
  base: "/studio/",
  plugins: [react()],
  build: { outDir: "dist", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
