import { getAxios } from "../../api/axiosInstance";

/**
 * Generate a unique conversion ID for Reddit CAPI
 */
function generateConversionId() {
    return Date.now().toString() + "-" + Math.random().toString(36).slice(2);
}

/**
 * Track Reddit conversion event
 * @param {string} eventName - The event name ('Signup', 'Upgrade', 'ApplicationKitCreation')
 * @param {Object} userData - User data object containing email, phone, userId
 */
export const trackRedditConversion = (eventName, userData = {}) => {
    if (typeof window === 'undefined' || !window.rdt) {
        console.warn('Reddit Pixel not initialized');
        return;
    }

    const conversionId = generateConversionId();

    // Fire Reddit Pixel event
    window.rdt('track', eventName, {
        conversion_id: conversionId
    });

    // Send data to n8n webhook for CAPI
    const payload = {
        event_name: eventName,
        conversion_id: conversionId,
        email: userData.email || null,
        phone: userData.phone || null,
        external_id: userData.userId || null,
    };

    getAxios("reddit-capi", "post", payload, false)
        .then(() => {
            console.log('Reddit CAPI event sent successfully');
        })
        .catch(error => {
            console.warn('Reddit CAPI webhook error:', error);
        });
};
