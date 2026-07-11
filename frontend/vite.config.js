import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],

  server: {
    port: 5173,       // Frontend always runs on http://localhost:5173
    strictPort: true, // Error instead of silently picking another port
    open: false,      // Don't auto-open the browser
  },
});
