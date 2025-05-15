import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import posthog from "posthog-js";

function usePageView() {
  const location = useLocation();
  useEffect(() => {
    posthog.capture("$pageview");
  }, [location]);
}
