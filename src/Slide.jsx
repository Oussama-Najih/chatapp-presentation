import { useEffect, useRef } from "react";
import cssDeck from "./deck.css?raw";
import { slides } from "./slides.js";

// Affiche une slide de la présentation telle quelle, isolée du style du site (shadow DOM).
const BASE = `
:host { display:block; }
.scene { position:absolute; left:0; top:0; width:1920px; height:1080px; transform-origin:0 0; }
:where(div) { position:relative; }
section { position:relative; width:1920px; height:1080px; overflow:hidden; }
aside { display:none; }
x-icon { display:block; }
x-icon svg { width:100%; height:100%; display:block; }
x-connector { display:contents; }
x-connector svg { position:absolute; left:0; top:0; overflow:visible; pointer-events:none; }
video { background:#0E1728; }
`;

const ICONES = {
  Lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  Chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>',
  Cloud: '<path d="M7 19a5 5 0 0 1-.5-10A6 6 0 0 1 18 10a4.5 4.5 0 0 1 0 9z"/>',
  Verified: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  Settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  Code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
  Key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  Users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/>'
};

function preparer(racine) {
  racine.querySelectorAll("x-icon").forEach((e) => {
    e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONES[e.getAttribute("name")] ?? ""}</svg>`;
  });

  racine.querySelectorAll("x-connector").forEach((e, i) => {
    const [x1, y1, x2, y2] = ["x1", "y1", "x2", "y2"].map((a) => Number(e.getAttribute(a)));
    const tete = e.getAttribute("head") ?? "end";
    const ouverte = e.getAttribute("head-end") === "open";
    const epaisseur = parseFloat(e.style.borderWidth) || 3;
    const tirets = e.style.borderStyle === "dashed" ? 'stroke-dasharray="10 8"' : "";
    const trace = e.getAttribute("route") === "hv" ? `M${x1} ${y1}H${x2}V${y2}` : `M${x1} ${y1}L${x2} ${y2}`;
    const pointe = ouverte
      ? '<path d="M1 1L11 6L1 11" fill="none" stroke="currentColor" stroke-width="1.500"/>'
      : '<path d="M0 0L12 6L0 12z" fill="currentColor"/>';
    e.innerHTML = `<svg width="1" height="1"><defs><marker id="p${i}" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="18" markerHeight="18" markerUnits="userSpaceOnUse" orient="auto-start-reverse">${pointe}</marker></defs><path d="${trace}" fill="none" stroke="currentColor" stroke-width="${epaisseur}" ${tirets} ${tete === "end" || tete === "both" ? `marker-end="url(#p${i})"` : ""} ${tete === "both" ? `marker-start="url(#p${i})"` : ""}/></svg>`;
  });

  racine.querySelectorAll("img[data-video]").forEach((img) => {
    const video = document.createElement("video");
    Object.assign(video, { src: `${import.meta.env.BASE_URL}demo.mp4`, poster: `${import.meta.env.BASE_URL}demo.jpg`, muted: true, playsInline: true, preload: "auto" });
    video.setAttribute("aria-label", img.alt);
    video.style.cssText = img.style.cssText;
    img.replaceWith(video);
  });
}

export default function Slide({ index, onVideo }) {
  const hote = useRef(null);

  useEffect(() => {
    const el = hote.current;
    const racine = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    racine.innerHTML = `<style>${BASE}${cssDeck}</style><div class="scene">${slides[index].html}</div>`;
    preparer(racine);
    const scene = racine.querySelector(".scene");
    const ajuster = () => (scene.style.transform = `scale(${el.clientWidth / 1920})`);
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(el);
    onVideo?.(racine.querySelector("video"));
    return () => {
      observateur.disconnect();
      onVideo?.(null);
    };
  }, [index, onVideo]);

  return <div className="slide" ref={hote} />;
}
