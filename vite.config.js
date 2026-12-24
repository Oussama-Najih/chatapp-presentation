import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base relative : le site fonctionne aussi dans le sous-dossier de GitHub Pages.
export default defineConfig({ base: "./", plugins: [react()], server: { port: 5180, strictPort: true } });
