/**
 * Trigger Google Ads conversion tracking via GTM
 * GTM will handle forwarding to Google Ads and GA4
 */
export const trackConversion = () => {
  // Push to GTM dataLayer with all conversion data
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push({
      event: 'conversion',
      conversion_type: 'google_ads',
      send_to: 'AW-17791535806/AsYYCJK62M4bEL6V1aNC',
      value: 1.0,
      currency: 'GBP',
      transaction_id: Date.now().toString()
    });
  }
};
