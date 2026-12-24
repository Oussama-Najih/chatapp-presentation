import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Produit un seul fichier HTML (code, styles, polices et vidéo inclus) qui s'ouvre sans serveur.
const enBase64 = (fichier, type) => `data:${type};base64,${readFileSync(new URL(`./public/${fichier}`, import.meta.url)).toString("base64")}`;

const unSeulFichier = {
  name: "un-seul-fichier",
  enforce: "post",
  generateBundle(_, bundle) {
    const html = bundle["index.html"];
    let js = "";
    let css = "";
    for (const [nom, f] of Object.entries(bundle)) {
      if (f.type === "chunk") js += f.code;
      else if (nom.endsWith(".css")) css += f.source;
      if (nom !== "index.html") delete bundle[nom];
    }
    js = js
      .replaceAll("/demo.mp4", () => enBase64("demo.mp4", "video/mp4"))
      .replaceAll("/demo.jpg", () => enBase64("demo.jpg", "image/jpeg"))
      .replaceAll("</script", "<\\/script");
    html.source = html.source
      .replace(/\s*<script[^>]*src=[^>]*><\/script>/g, "")
      .replace(/\s*<link[^>]*rel="stylesheet"[^>]*>/g, "")
      .replace("</head>", () => `<style>${css}</style>\n  </head>`)
      .replace("</body>", () => `<script type="module">${js}</script>\n  </body>`);
    html.fileName = "ChatApp-presentateur.html";
  }
};

export default defineConfig({
  plugins: [react(), unSeulFichier],
  publicDir: false,
  build: { outDir: "autonome", assetsInlineLimit: 1e8, modulePreload: false, chunkSizeWarningLimit: 1e5 }
});
