/**
 * Trigger Google Ads conversion tracking
 * Also tracks in GTM for additional analytics
 */
export const trackConversion = () => {
    // Track Google Ads conversion
    if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'conversion', {
            send_to: 'AW-17791535806/AsYYCJK62M4bEL6V1aNC',
            value: 1.0,
            currency: 'GBP',
        });
    }

    // Track in Google Tag Manager
    if (typeof window !== 'undefined' && window.dataLayer) {
        window.dataLayer.push({
            event: 'conversion',
            conversion_type: 'google_ads',
            value: 1.0,
            currency: 'GBP'
        });
    }

    // Track in Google Analytics 4
    if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'purchase', {
            value: 1.0,
            currency: 'GBP',
            transaction_id: Date.now().toString()
        });
    }
};
