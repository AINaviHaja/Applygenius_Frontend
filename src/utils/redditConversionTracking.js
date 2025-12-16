import { getAxios } from "../../api/axiosInstance";

/**
 * Generate a unique conversion ID for Reddit CAPI
 */
function generateConversionId() {
  return Date.now().toString() + "-" + Math.random().toString(36).slice(2);
}

/**
 * Track Reddit conversion event via CAPI webhook only
 * @param {string} eventName - The event name ('SignUp', 'Lead', 'Purchase', 'AddToCart', 'ViewContent')
 * @param {Object} userData - User data object containing email, phone, userId, value, currency
 */
export const trackRedditConversion = (eventName, userData = {}) => {
  if (typeof window === 'undefined') {
    return;
  }

  const conversionId = generateConversionId();

  // Send data to n8n webhook for Reddit CAPI
  const payload = {
    event_name: eventName,
    conversion_id: conversionId,
    email: userData.email || null,
    phone: userData.phone || null,
    external_id: userData.userId || null,
    value: userData.value || null,
    currency: userData.currency || 'GBP',
    transaction_id: userData.transactionId || null,
  };

  getAxios("reddit-capi", "post", payload, false)
    .then(() => {
      console.log(`Reddit CAPI ${eventName} event sent successfully`);
    })
    .catch(error => {
      console.warn('Reddit CAPI webhook error:', error);
    });
};
