import { useCallback, useEffect, useRef, useState } from "react";
import Slide from "./Slide.jsx";
import { CANAL, slides } from "./slides.js";
import { notes, notesVideo } from "./notes.js";

const minutes = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Texte({ children }) {
  return children.split("**").map((bout, i) => (i % 2 ? <strong key={i}>{bout}</strong> : bout));
}

function Chrono() {
  const [debut, setDebut] = useState(() => Date.now());
  const [maintenant, setMaintenant] = useState(debut);
  useEffect(() => {
    const id = setInterval(() => setMaintenant(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="chrono">
      <span>{minutes(Math.max(0, maintenant - debut) / 1000)}</span>
      <button onClick={() => { setDebut(Date.now()); setMaintenant(Date.now()); }}>Remettre à zéro</button>
    </div>
  );
}

function NotesVideo({ temps, onAller }) {
  const actif = notesVideo.findLastIndex((n) => temps >= n.debut);
  const courante = useRef(null);
  useEffect(() => {
    courante.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [actif]);

  return (
    <ol className="replique-liste">
      {notesVideo.map((n, i) => {
        const etat = i === actif ? "active" : i < actif ? "passee" : "";
        const part = i === actif ? Math.min(1, (temps - n.debut) / (n.fin - n.debut)) : 0;
        return (
          <li key={n.debut} ref={i === actif ? courante : null}>
            {n.titre && <h3>{n.titre}</h3>}
            <button className={`replique ${etat}`} aria-current={i === actif} onClick={() => onAller(n.debut)}>
              <time>{minutes(n.debut)}</time>
              <span>{n.texte}</span>
              {i === actif && <i style={{ transform: `scaleX(${part})` }} />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default function Presentateur() {
  const [index, setIndex] = useState(() => Math.min(slides.length - 1, Math.max(0, Number(location.hash.slice(1)) - 1 || 0)));
  const [temps, setTemps] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [publicOuvert, setPublicOuvert] = useState(false);
  const [taille, setTaille] = useState(() => Number(localStorage.getItem("taille-notes")) || 24);
  const video = useRef(null);
  const canal = useRef(null);
  const zone = useRef(null);
  const indexRef = useRef(index);
  indexRef.current = index;

  const { id } = slides[index];
  const estVideo = id === "demo";

  const diffuserVideo = useCallback(() => {
    const v = video.current;
    if (v) canal.current?.postMessage({ type: "video", t: v.currentTime, lecture: !v.paused });
  }, []);

  const basculer = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const aller = useCallback((n) => setIndex(Math.min(slides.length - 1, Math.max(0, n))), []);

  const surTouche = useCallback((touche) => {
    const i = indexRef.current;
    if (touche === "ArrowRight" || touche === "PageDown") aller(i + 1);
    else if (touche === "ArrowLeft" || touche === "PageUp") aller(i - 1);
    else if (touche === " ") video.current ? basculer() : aller(i + 1);
    else return false;
    return true;
  }, [aller, basculer]);

  // Suit la vidéo image par image pendant la lecture, pour que les notes changent au bon moment.
  const surVideo = useCallback((v) => {
    video.current = v;
    setTemps(0);
    setLecture(false);
    if (!v) return;
    let trame = 0;
    const suivre = () => {
      setTemps(v.currentTime);
      if (!v.paused) trame = requestAnimationFrame(suivre);
    };
    const changer = () => {
      setLecture(!v.paused);
      cancelAnimationFrame(trame);
      suivre();
      diffuserVideo();
    };
    ["play", "pause", "seeked", "ended"].forEach((e) => v.addEventListener(e, changer));
    v.addEventListener("timeupdate", () => {
      setTemps(v.currentTime);
      diffuserVideo();
    });
    diffuserVideo();
  }, [diffuserVideo]);

  useEffect(() => {
    const c = new BroadcastChannel(CANAL);
    canal.current = c;
    c.onmessage = ({ data }) => {
      if (data.type === "bonjour") {
        setPublicOuvert(true);
        c.postMessage({ type: "slide", index: indexRef.current });
        diffuserVideo();
      }
      if (data.type === "au-revoir") setPublicOuvert(false);
      if (data.type === "touche") surTouche(data.key);
    };
    return () => c.close();
  }, [diffuserVideo, surTouche]);

  useEffect(() => {
    canal.current?.postMessage({ type: "slide", index });
    history.replaceState(null, "", `#${index + 1}`);
    zone.current?.scrollTo(0, 0);
  }, [index]);

  useEffect(() => {
    const touche = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " " && e.target.closest?.("button")) return;
      if (e.target.matches?.("input")) return;
      if (surTouche(e.key)) e.preventDefault();
    };
    // Après un clic à la souris, le bouton perd le focus : Espace commande alors la vidéo ou la slide.
    const clic = (e) => e.detail > 0 && document.activeElement?.blur();
    window.addEventListener("keydown", touche);
    window.addEventListener("click", clic);
    return () => {
      window.removeEventListener("keydown", touche);
      window.removeEventListener("click", clic);
    };
  }, [surTouche]);

  useEffect(() => localStorage.setItem("taille-notes", taille), [taille]);

  function allerVideo(t) {
    if (video.current) video.current.currentTime = t;
  }

  const duree = notesVideo.at(-1).fin;

  return (
    <div className="presentateur">
      <main className="gauche">
        <div className="barre-haut">
          <Chrono />
          <button className={publicOuvert ? "" : "principal"} onClick={() => window.open("?public", "chatapp-public", "popup,width=1280,height=720")}>
            {publicOuvert ? "Écran public ouvert" : "Ouvrir l’écran public"}
          </button>
        </div>

        <Slide index={index} onVideo={surVideo} />

        {estVideo && (
          <div className="commandes-video">
            <button className="principal" onClick={basculer}>{lecture ? "Pause" : "Lire la vidéo"}</button>
            <input type="range" min="0" max={duree} step="0.1" value={temps} aria-label="Position dans la vidéo" onChange={(e) => allerVideo(Number(e.target.value))} />
            <span>{minutes(temps)} / {minutes(duree)}</span>
          </div>
        )}

        <nav>
          <button onClick={() => aller(index - 1)} disabled={index === 0}>Précédent</button>
          <span>Slide {index + 1} sur {slides.length}</span>
          <button onClick={() => aller(index + 1)} disabled={index === slides.length - 1}>Suivant</button>
        </nav>
      </main>

      <section className="droite" aria-label="Notes">
        <header>
          <h1>{notes[id].titre}</h1>
          <div>
            <button onClick={() => setTaille((t) => Math.max(16, t - 2))} aria-label="Réduire les notes">A−</button>
            <button onClick={() => setTaille((t) => Math.min(44, t + 2))} aria-label="Agrandir les notes">A+</button>
          </div>
        </header>
        <div className="notes" ref={zone} style={{ fontSize: taille }}>
          {notes[id].texte.map((p) => <p key={p}><Texte>{p}</Texte></p>)}
          {estVideo && <NotesVideo temps={temps} onAller={allerVideo} />}
          {notes[id].apres?.map((p) => <p key={p}><Texte>{p}</Texte></p>)}
        </div>
      </section>
    </div>
  );
}
