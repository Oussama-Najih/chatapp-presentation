import { createRoot } from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/space-grotesk/700.css";
import "./styles.css";
import Presentateur from "./Presentateur.jsx";
import EcranPublic from "./EcranPublic.jsx";

const estPublic = new URLSearchParams(window.location.search).has("public");
createRoot(document.getElementById("root")).render(estPublic ? <EcranPublic /> : <Presentateur />);
