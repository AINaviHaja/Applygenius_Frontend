import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import posthog from "posthog-js";

function usePageView() {
  const location = useLocation();

  useEffect(() => {
    // Track page view in PostHog
    posthog.capture("$pageview");

    // Track page view in Google Analytics 4
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("event", "page_view", {
        page_path: location.pathname + location.search,
        page_location: window.location.href,
        page_title: document.title,
      });
    }

    // Track page view in Google Tag Manager
    if (typeof window !== "undefined" && window.dataLayer) {
      window.dataLayer.push({
        event: "pageview",
        page: {
          path: location.pathname,
          url: window.location.href,
          title: document.title,
        },
      });
    }

    // Track page view in Reddit Pixel
    if (typeof window !== "undefined" && window.rdt) {
      window.rdt("track", "PageVisit");
    }
  }, [location]);
}

export default usePageView;
