import { tmpdir } from "node:os";
import { join } from "node:path";

// Dossier de travail court : sous Windows, un chemin trop long fait échouer git.
process.env.CACHE_DIR = join(tmpdir(), "ghp");
const { default: ghpages } = await import("gh-pages");
await ghpages.publish("dist", { nojekyll: true, message: "Mise en ligne du site" });
console.log("Site envoyé sur la branche gh-pages.");
