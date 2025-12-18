import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./store/store";
import App from "./App";
import "./index.css";
import { HelmetProvider } from "react-helmet-async";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";

const urlParams = new URLSearchParams(window.location.search);
const distinct_id = urlParams.get("ph_distinct_id");
const session_id = urlParams.get("ph_session_id");

// Clean up the URL after extracting parameters
if (distinct_id || session_id) {
  const cleanUrl =
    window.location.pathname +
    window.location.search
      .replace(/[?&]ph_distinct_id=[^&]*/g, "")
      .replace(/[?&]ph_session_id=[^&]*/g, "")
      .replace(/^\?&/, "?")
      .replace(/\?$/, "");
  window.history.replaceState(null, "", cleanUrl || window.location.pathname);
}

posthog.init("phc_wxOMfjlbR8sY6DNHPhE2lH9PuMvcBMh42DufwMR8dPS", {
  // api_host: "https://eu.i.posthog.com",
  api_host: "https://app.i.posthog.com",

  cross_subdomain_cookie: true,
  persistence: "localStorage+cookie",
  capture_pageview: true,
  bootstrap: distinct_id
    ? {
        distinctID: distinct_id,
        ...(session_id && { sessionID: session_id }),
      }
    : undefined,
});

// Attach PostHog to window for global access (required for eventTracking.js)
window.posthog = posthog;

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <BrowserRouter>
        <HelmetProvider>
          <PostHogProvider client={posthog}>
            <App />
          </PostHogProvider>
        </HelmetProvider>
      </BrowserRouter>
    </PersistGate>
  </Provider>
);
