import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { PersistGate } from "redux-persist/integration/react"; // Import PersistGate
import { store, persistor } from "./store/store";
import App from "./App";
import "./index.css";
import { HelmetProvider } from "react-helmet-async";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";

posthog.init("phc_wxOMfjlbR8sY6DNHPhE2lH9PuMvcBMh42DufwMR8dPS", {
  api_host: "https://eu.i.posthog.com",
  cross_subdomain_cookie: true,
  persistence: "localStorage+cookie",

  capture_pageview: true, // We'll handle this manually
  // api_host: "https://app.posthog.com",

  // capture_pageview: true, // optional
});

createRoot(document.getElementById("root")).render(
  // <StrictMode>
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
  // </StrictMode>
);
