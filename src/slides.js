import deck from "./deck.json";

const fichiers = import.meta.glob("./slides/*.html", { query: "?raw", import: "default", eager: true });

// Les images /_blob/ n'existent que dans la présentation Claude : la vidéo locale les remplace.
export const slides = deck.order.map((id) => ({ id, html: fichiers[`./slides/${id}.html`].replace(/ src="\/_blob\/[^"]*"/g, "") }));
export const CANAL = "chatapp-presentation";
