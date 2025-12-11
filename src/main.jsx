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

// Parse hash parameters for cross-domain tracking from landing page
const hashParams = new URLSearchParams(window.location.hash.substring(1));
const distinct_id = hashParams.get("distinct_id");
const session_id = hashParams.get("session_id");

// Clean up the URL hash after extracting parameters
if (distinct_id || session_id) {
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search
  );
}

posthog.init("phc_wxOMfjlbR8sY6DNHPhE2lH9PuMvcBMh42DufwMR8dPS", {
  api_host: "https://eu.i.posthog.com",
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
