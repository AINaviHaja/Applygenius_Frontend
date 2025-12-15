import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import posthog from "posthog-js";

function usePageView() {
  const location = useLocation();

  useEffect(() => {
    // Track page view in PostHog
    posthog.capture("$pageview");

    // Track page view in GTM dataLayer - GTM will forward to GA4 and Reddit
    if (typeof window !== "undefined" && window.dataLayer) {
      window.dataLayer.push({
        event: "pageview",
        page_path: location.pathname + location.search,
        page_location: window.location.href,
        page_title: document.title,
        reddit_event_name: "PageVisit",
      });
    }
  }, [location]);
}

export default usePageView;
