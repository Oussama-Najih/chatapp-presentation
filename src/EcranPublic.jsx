import { useCallback, useEffect, useRef, useState } from "react";
import Slide from "./Slide.jsx";
import { CANAL } from "./slides.js";

// Fenêtre montrée au public : elle suit la fenêtre du présentateur, slide et vidéo comprises.
export default function EcranPublic() {
  const [index, setIndex] = useState(0);
  const [aide, setAide] = useState(true);
  const video = useRef(null);
  const etatVideo = useRef({ t: 0, lecture: false });

  const appliquer = useCallback(() => {
    const v = video.current;
    if (!v) return;
    const { t, lecture } = etatVideo.current;
    if (Math.abs(v.currentTime - t) > (lecture ? 0.35 : 0.05)) v.currentTime = t;
    if (lecture && v.paused) v.play().catch(() => {});
    if (!lecture && !v.paused) v.pause();
  }, []);

  const surVideo = useCallback((v) => {
    video.current = v;
    appliquer();
  }, [appliquer]);

  useEffect(() => {
    document.title = "ChatApp : écran public";
    const canal = new BroadcastChannel(CANAL);
    canal.onmessage = ({ data }) => {
      if (data.type === "slide") setIndex(data.index);
      if (data.type === "video") {
        etatVideo.current = data;
        appliquer();
      }
    };
    canal.postMessage({ type: "bonjour" });
    const touche = (e) => {
      if (["ArrowRight", "ArrowLeft", "PageDown", "PageUp", " "].includes(e.key)) {
        e.preventDefault();
        canal.postMessage({ type: "touche", key: e.key });
      }
    };
    const fermer = () => canal.postMessage({ type: "au-revoir" });
    window.addEventListener("keydown", touche);
    window.addEventListener("pagehide", fermer);
    return () => {
      window.removeEventListener("keydown", touche);
      window.removeEventListener("pagehide", fermer);
      canal.close();
    };
  }, [appliquer]);

  function pleinEcran() {
    setAide(false);
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  }

  return (
    <div className="public" onClick={pleinEcran}>
      <Slide index={index} onVideo={surVideo} />
      {aide && <p className="aide-public">Cliquez pour passer en plein écran</p>}
    </div>
  );
}
