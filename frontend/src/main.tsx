import "@/i18n";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "./components/ErrorBoundary";
import App from "./App";
import { installStaleBundleReload } from "./lib/staleBundle";
import "./styles/globals.css";

installStaleBundleReload();

// The browser keeps the pages it leaves, and Back would show the servers again after a logout.
window.addEventListener("pagehide", () => { document.body.hidden = true; });
window.addEventListener("pageshow", (e) => { if (e.persisted) window.location.reload(); });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
