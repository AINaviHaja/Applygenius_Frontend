/**
 * Trigger Google Ads conversion tracking
 */
export const trackConversion = () => {
    if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'conversion', {
            send_to: 'AW-17791535806/AsYYCJK62M4bEL6V1aNC',
            value: 1.0,
            currency: 'GBP',
        });
    }
};
