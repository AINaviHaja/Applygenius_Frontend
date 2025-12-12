/**
 * Unified event tracking across all platforms
 * Tracks events in Google Analytics 4, Google Tag Manager, and Reddit Pixel
 */

/**
 * Track a custom event across all platforms
 * @param {string} eventName - The name of the event
 * @param {Object} eventParams - Additional parameters for the event
 */
export const trackEvent = (eventName, eventParams = {}) => {
    // Track in Google Analytics 4 via gtag
    if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', eventName, eventParams);
    }

    // Track in Google Tag Manager
    if (typeof window !== 'undefined' && window.dataLayer) {
        window.dataLayer.push({
            event: eventName,
            ...eventParams
        });
    }

    // Track in Reddit Pixel (for standard events)
    if (typeof window !== 'undefined' && window.rdt) {
        // Reddit supports specific event names
        const redditEventMap = {
            'sign_up': 'SignUp',
            'login': 'Lead',
            'purchase': 'Purchase',
            'add_to_cart': 'AddToCart',
            'view_content': 'ViewContent',
            'search': 'Search',
            'button_click': 'Custom',
            'form_submit': 'Lead'
        };

        const redditEventName = redditEventMap[eventName] || 'Custom';
        window.rdt('track', redditEventName, eventParams);
    }
};

/**
 * Track button click events
 * @param {string} buttonName - The name/label of the button
 * @param {Object} additionalParams - Additional parameters
 */
export const trackButtonClick = (buttonName, additionalParams = {}) => {
    trackEvent('button_click', {
        button_name: buttonName,
        ...additionalParams
    });
};

/**
 * Track form submissions
 * @param {string} formName - The name of the form
 * @param {Object} additionalParams - Additional parameters
 */
export const trackFormSubmit = (formName, additionalParams = {}) => {
    trackEvent('form_submit', {
        form_name: formName,
        ...additionalParams
    });
};

/**
 * Track user sign up
 * @param {string} method - The sign up method (email, google, etc.)
 * @param {Object} userData - User data (email, userId, etc.)
 */
export const trackSignUp = (method = 'email', userData = {}) => {
    trackEvent('sign_up', {
        method: method,
        ...userData
    });

    // Track in Reddit Pixel with CAPI if available
    if (userData.email || userData.userId) {
        const { trackRedditConversion } = require('./redditConversionTracking');
        trackRedditConversion('SignUp', userData);
    }
};

/**
 * Track user login
 * @param {string} method - The login method
 */
export const trackLogin = (method = 'email') => {
    trackEvent('login', {
        method: method
    });
};

/**
 * Track purchases/subscriptions
 * @param {Object} purchaseData - Purchase data (value, currency, plan_id, etc.)
 */
export const trackPurchase = (purchaseData = {}) => {
    const { value = 0, currency = 'USD', ...otherParams } = purchaseData;

    trackEvent('purchase', {
        value: value,
        currency: currency,
        ...otherParams
    });

    // Track Reddit conversion with CAPI
    if (purchaseData.email || purchaseData.userId) {
        const { trackRedditConversion } = require('./redditConversionTracking');
        trackRedditConversion('Purchase', purchaseData);
    }
};

/**
 * Track application kit creation
 * @param {Object} kitData - Kit creation data
 */
export const trackApplicationKitCreation = (kitData = {}) => {
    trackEvent('application_kit_created', kitData);

    // Track in Reddit with CAPI
    if (kitData.email || kitData.userId) {
        const { trackRedditConversion } = require('./redditConversionTracking');
        trackRedditConversion('ApplicationKitCreation', kitData);
    }
};

/**
 * Track plan upgrades
 * @param {Object} upgradeData - Upgrade data
 */
export const trackPlanUpgrade = (upgradeData = {}) => {
    trackEvent('plan_upgrade', upgradeData);

    // Track Google Ads conversion
    const { trackConversion } = require('./conversionTracking');
    trackConversion();

    // Track Reddit conversion with CAPI
    if (upgradeData.email || upgradeData.userId) {
        const { trackRedditConversion } = require('./redditConversionTracking');
        trackRedditConversion('Upgrade', upgradeData);
    }
};

/**
 * Track content views
 * @param {string} contentType - Type of content (article, video, etc.)
 * @param {string} contentId - ID or name of the content
 */
export const trackContentView = (contentType, contentId) => {
    trackEvent('view_content', {
        content_type: contentType,
        content_id: contentId
    });
};

/**
 * Track search queries
 * @param {string} searchTerm - The search term
 */
export const trackSearch = (searchTerm) => {
    trackEvent('search', {
        search_term: searchTerm
    });
};
