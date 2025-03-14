import { ApplicationInsights } from "@microsoft/applicationinsights-web";

const appInsights = new ApplicationInsights({
  config: {
    connectionString:
      "InstrumentationKey=dbeae6cc-9377-4cb3-8f7d-089ac4fbb84f;IngestionEndpoint=https://eastus-8.in.applicationinsights.azure.com/",
    enableAutoRouteTracking: true, // Track route changes automatically
    enableCorsCorrelation: true,
  },
});

appInsights.loadAppInsights();
appInsights.trackPageView(); // Track initial page load

export default appInsights;
