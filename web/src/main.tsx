import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/special-elite/400.css";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/600.css";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./index.css";
import { aplicaPreferencies } from "./lib/preferencies.ts";
import App from "./App.tsx";

aplicaPreferencies();
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
