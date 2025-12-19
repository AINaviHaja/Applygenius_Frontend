/**
 * Unified Event Tracking for GTM, PostHog, Clarity, and Reddit CAPI
 * Based on conversion funnel: Awareness → Acquisition → Activation → Revenue
 *
 * Platforms:
 * - GTM dataLayer: Forwards to GA4, Google Ads, and other integrations
 * - PostHog: Product analytics and feature tracking
 * - Microsoft Clarity: Session recording with custom tags
 * - Reddit CAPI: Server-side conversion tracking via webhook
 */

import { trackRedditConversion } from './redditConversionTracking';

/**
 * Initialize tracking platforms
 */
const initializeTracking = () => {
    if (typeof window === 'undefined') return { posthog: null, clarity: null, dataLayer: null };

    // Ensure dataLayer exists
    window.dataLayer = window.dataLayer || [];

    return {
        posthog: window.posthog || null,
        clarity: window.clarity || null,
        dataLayer: window.dataLayer
    };
};

/**
 * Core tracking function - sends to all platforms
 * @param {string} eventName - Event name
 * @param {Object} properties - Event properties
 * @param {string} pageStage - Funnel stage: 'awareness', 'acquisition', 'activation', 'revenue'
 * @param {boolean} sendToReddit - Whether to send to Reddit CAPI
 */
const trackToAllPlatforms = (eventName, properties = {}, pageStage = 'activation', sendToReddit = false) => {
    const { posthog, clarity, dataLayer } = initializeTracking();

    // GTM dataLayer
    if (dataLayer) {
        dataLayer.push({
            event: eventName,
            page_stage: pageStage,
            ...properties
        });
        console.log('[GTM] Event tracked:', eventName, properties);
    }

    // PostHog
    if (posthog && typeof posthog.capture === 'function') {
        posthog.capture(eventName, {
            page_stage: pageStage,
            ...properties
        });
        console.log('[PostHog] Event tracked:', eventName, properties);
    } else {
        console.warn('[PostHog] Not available for event:', eventName, 'window.posthog:', window.posthog);
    }

    // Clarity - set custom tags
    if (clarity && properties) {
        Object.entries(properties).forEach(([key, value]) => {
            if (value !== null && value !== undefined) {
                clarity('set', key, String(value));
            }
        });
    }

    // Reddit CAPI (for conversion events only)
    if (sendToReddit && (properties.email || properties.userId)) {
        trackRedditConversion(eventName, properties);
    }
};

// ===========================
// AWARENESS STAGE
// ===========================

/**
 * Track page view
 * Trigger: User lands on any page
 */
export const trackPageView = (pagePath, pageTitle) => {
    trackToAllPlatforms('page_view', {
        page_path: pagePath,
        page_title: pageTitle,
        timestamp: new Date().toISOString()
    }, 'awareness');
};

/**
 * Track visit to signup page
 * Trigger: User navigates to signup
 */
export const trackVisitSignup = () => {
    trackToAllPlatforms('visit_signup', {
        source: 'signup_page'
    }, 'awareness');
};

// ===========================
// ACQUISITION STAGE
// ===========================

/**
 * Track onboarding start
 * Trigger: User begins signup process
 * GTM Event: signup_initiated
 */
export const trackOnboardingStart = (userData = {}) => {
    trackToAllPlatforms('signup_initiated', {
        user_id: userData.userId,
        signup_location: userData.signupLocation || 'signup_page',
        method: userData.method || 'email',
        has_playing_field: userData.hasPlayingField || false
    }, 'acquisition');
};

/**
 * Track onboarding completion
 * Trigger: OTP verified / signup completed
 * GTM Event: registration_complete
 * Reddit Event: SignUp
 */
export const trackOnboardingCompleted = (userData = {}) => {
    trackToAllPlatforms('registration_complete', {
        user_id: userData.userId,
        email: userData.email,
        registration_method: userData.method || 'email',
        playing_field_validated: true,
        allow_clicks_to_proceed: true
    }, 'acquisition', true); // Send to Reddit CAPI
};

/**
 * Track user login
 * Trigger: Successful login
 * GTM Event: sign_in_completed
 * Reddit Event: Lead
 */
export const trackLogin = (userData = {}) => {
    trackToAllPlatforms('sign_in_completed', {
        user_id: userData.userId,
        email: userData.email,
        login_method: userData.method || 'email'
    }, 'acquisition', true); // Send to Reddit CAPI
};

/**
 * Track authentication step completed
 * Trigger: After email is entered and validated OR after OTP code is entered
 * GTM Event: authentication_step_completed
 */
export const trackAuthenticationStepCompleted = (stepData = {}) => {
    trackToAllPlatforms('authentication_step_completed', {
        user_id: stepData.userId,
        email: stepData.email,
        step_type: stepData.stepType, // 'email_entered' or 'code_entered'
        auth_flow: stepData.authFlow || 'unknown', // 'login' or 'signup'
        timestamp: new Date().toISOString()
    }, 'acquisition');
};

// ===========================
// ACTIVATION STAGE
// ===========================

/**
 * Track dashboard used
 * Trigger: Dashboard page loads after authentication
 * GTM Event: feature_dashboard_used
 */
export const trackDashboardUsed = (userData = {}) => {
    trackToAllPlatforms('feature_dashboard_used', {
        user_id: userData.userId,
        email: userData.email,
        session_start: new Date().toISOString(),
        page_location: 'dashboard'
    }, 'activation');
};

/**
 * Track impression of application modal
 * Trigger: User sees "new application" modal
 * GTM Event: onboarding_started
 */
export const trackApplicationImpression = (userId) => {
    trackToAllPlatforms('onboarding_started', {
        user_id: userId,
        onboarding_step: '1',
        modal_shown: true
    }, 'activation');
};

/**
 * Track application started
 * Trigger: User clicks to start new application (post-modal submission)
 * GTM Event: new_application_created
 */
export const trackApplicationStarted = (userData = {}) => {
    trackToAllPlatforms('new_application_created', {
        user_id: userData.userId,
        email: userData.email,
        application_type: userData.applicationType || 'job_application',
        job_title: userData.jobTitle,
        application_step: 'upload'
    }, 'activation');
};

/**
 * Track new application created
 * Trigger: Application record created (redirect to application step/pending)
 * GTM Event: new_application_created
 */
export const trackNewApplication = (appData = {}) => {
    trackToAllPlatforms('new_application_created', {
        user_id: appData.userId,
        application_id: appData.applicationId,
        application_type: appData.applicationType || 'job_application',
        step: 'created',
        redirection: 'application_upload_pending'
    }, 'activation');
};

/**
 * Track application viewed (1st step)
 * Trigger: User lands on upload file screen
 * GTM Event: first_step_viewed
 */
export const trackApplicationViewed = (appData = {}) => {
    trackToAllPlatforms('first_step_viewed', {
        user_id: appData.userId,
        application_id: appData.applicationId,
        action_type: 'upload_screen_viewed',
        step: 'upload_landing'
    }, 'activation');
};

/**
 * Track application completed
 * Trigger: User completes upload/waiting step, lands on checkout
 * GTM Event: first_step_completed
 * Reddit Event: AddToCart
 */
export const trackApplicationCompleted = (appData = {}) => {
    trackToAllPlatforms('first_step_completed', {
        user_id: appData.userId,
        email: appData.email,
        application_id: appData.applicationId,
        action_type: 'application_submitted',
        step: 'completed',
        next_action: 'checkout_page'
    }, 'activation', true); // Send to Reddit CAPI
};

/**
 * Track application analyzed
 * Trigger: User's CV/Resume is analyzed by the system
 * GTM Event: application_analyzed
 */
export const trackApplicationAnalyzed = (appData = {}) => {
    trackToAllPlatforms('application_analyzed', {
        user_id: appData.userId,
        email: appData.email,
        application_id: appData.applicationId,
        analysis_type: appData.analysisType || 'cv_analysis',
        ats_score: appData.atsScore,
        action_type: 'cv_analyzed',
        timestamp: new Date().toISOString()
    }, 'activation');
};

/**
 * Track first application onboarding completed
 * Trigger: User completes their first application analysis (true onboarding completion)
 * GTM Event: onboarding_completed
 * Reddit Event: Lead
 */
export const trackFirstApplicationCompleted = (appData = {}) => {
    trackToAllPlatforms('onboarding_completed', {
        user_id: appData.userId,
        email: appData.email,
        application_id: appData.applicationId,
        ats_score: appData.atsScore,
        milestone: 'first_application_analyzed',
        timestamp: new Date().toISOString()
    }, 'activation', true);
};

/**
 * Track tailored resume generated
 * Trigger: Tailored resume/CV is generated for the user
 * GTM Event: tailored_resume_generated
 */
export const trackTailoredResumeGenerated = (appData = {}) => {
    trackToAllPlatforms('tailored_resume_generated', {
        user_id: appData.userId,
        email: appData.email,
        application_id: appData.applicationId,
        job_title: appData.jobTitle,
        company_name: appData.companyName,
        resume_template: appData.resumeTemplate || 'default',
        action_type: 'resume_tailored',
        timestamp: new Date().toISOString()
    }, 'activation');
};

/**
 * Track upgrade funnel entry
 * Trigger: User visits the application screen (sees upgrade prompt)
 * GTM Event: upgrade_initiated
 */
export const trackUpgradeFunnel = (userData = {}) => {
    trackToAllPlatforms('upgrade_initiated', {
        user_id: userData.userId,
        screen: 'application_screen',
        upgrade_shown: true,
        plan_selected: userData.planSelected || 'not_selected'
    }, 'revenue');
};

/**
 * Track pricing viewed
 * Trigger: User views pricing/pricelist details
 * GTM Event: pricing_page_viewed
 */
export const trackPricingViewed = (pricingData = {}) => {
    trackToAllPlatforms('pricing_page_viewed', {
        user_id: pricingData.userId,
        screen: 'pricing_list',
        plans_shown: pricingData.plansShown
    }, 'revenue');
};

/**
 * Track upgrade CTA clicked
 * Trigger: User clicks upgrade button/link
 * GTM Event: upgrade_initiated
 * Reddit Event: ViewContent
 */
export const trackUpgradeCTAClicked = (userData = {}) => {
    trackToAllPlatforms('upgrade_initiated', {
        user_id: userData.userId,
        email: userData.email,
        upgrade_location: userData.ctaLocation || 'pricing_page',
        plan_selected: userData.planSelected || 'not_selected'
    }, 'revenue', true); // Send to Reddit CAPI
};

/**
 * Track checkout started
 * Trigger: User lands on checkout page
 * GTM Event: checkout_started
 */
export const trackCheckoutStarted = (checkoutData = {}) => {
    trackToAllPlatforms('checkout_started', {
        user_id: checkoutData.userId,
        email: checkoutData.email,
        checkout_id: checkoutData.checkoutId,
        plan: checkoutData.planName || 'unknown',
        plan_id: checkoutData.planId,
        value: checkoutData.value,
        currency: checkoutData.currency || 'GBP'
    }, 'revenue');
};

/**
 * Track purchase initiated
 * Trigger: User submits payment (optional tracking point)
 * GTM Event: payment_info_added
 */
export const trackPurchaseInitiated = (purchaseData = {}) => {
    trackToAllPlatforms('payment_info_added', {
        user_id: purchaseData.userId,
        email: purchaseData.email,
        order_id: purchaseData.orderId,
        payment_method: purchaseData.paymentMethod || 'credit_card',
        value: purchaseData.value,
        currency: purchaseData.currency || 'GBP',
        plan_id: purchaseData.planId
    }, 'revenue');
};

// ===========================
// REVENUE STAGE
// ===========================

/**
 * Track payment failed
 * Trigger: Payment processing error
 * GTM Event: payment_failed
 */
export const trackPaymentFailed = (failureData = {}) => {
    trackToAllPlatforms('payment_failed', {
        user_id: failureData.userId,
        email: failureData.email,
        error_code: failureData.errorCode,
        error_message: failureData.errorMessage,
        order_id: failureData.orderId
    }, 'revenue');
};

/**
 * Track payment successful (REVENUE EVENT)
 * Trigger: Payment processed successfully
 * GTM Event: purchase_complete
 * Reddit Event: Purchase (CONVERSION)
 *
 * Full Kits Activated:
 * - GTM dataLayer: Forward to GA4, Google Ads
 * - Upload Web API to send
 * - Created Plan Conversion
 * - Google Ads: Profit/Conversion
 * - Clarity: Subscription Session
 * - LinkedIn Purchase
 */
export const trackPaymentSuccessful = (revenueData = {}) => {
    const { posthog, clarity, dataLayer } = initializeTracking();

    const eventProperties = {
        user_id: revenueData.userId,
        email: revenueData.email,
        transaction_id: revenueData.transactionId,
        order_id: revenueData.orderId,
        plan: revenueData.planName,
        value: revenueData.value,
        currency: revenueData.currency || 'GBP',
        plan_id: revenueData.planId,
        plan_name: revenueData.planName,
        subscription_id: revenueData.subscriptionId,
        payment_method: revenueData.paymentMethod || 'credit_card'
    };

    // GTM dataLayer - purchase_complete
    if (dataLayer) {
        dataLayer.push({
            event: 'purchase_complete',
            page_stage: 'revenue',
            ...eventProperties
        });
        console.log('[GTM] purchase_complete tracked:', eventProperties);
    }

    // PostHog with revenue tracking
    if (posthog && typeof posthog.capture === 'function') {
        posthog.capture('purchase_complete', {
            page_stage: 'revenue',
            ...eventProperties
        });
        console.log('[PostHog] purchase_complete tracked:', eventProperties);

        // Set user properties for revenue
        if (posthog.people && typeof posthog.people.set === 'function') {
            posthog.people.set({
                plan: revenueData.planName,
                subscription_status: 'active',
                last_payment: new Date().toISOString()
            });
        }
    } else {
        console.warn('[PostHog] Not available for purchase_complete');
    }

    // Clarity - mark as paying customer
    if (clarity) {
        clarity('set', 'subscription_status', 'active');
        clarity('set', 'plan', revenueData.planName);
        clarity('set', 'customer_value', revenueData.value);
    }

    // Reddit CAPI - Purchase conversion
    trackRedditConversion('Purchase', {
        email: revenueData.email,
        userId: revenueData.userId,
        value: revenueData.value,
        currency: revenueData.currency,
        transactionId: revenueData.transactionId
    });
};

// ===========================
// ADDITIONAL TRACKING
// ===========================

/**
 * Track button clicks
 */
export const trackButtonClick = (buttonName, properties = {}) => {
    trackToAllPlatforms('button_click', {
        button_name: buttonName,
        ...properties
    }, properties.page_stage || 'activation');
};

/**
 * Track form submissions
 */
export const trackFormSubmit = (formName, properties = {}) => {
    trackToAllPlatforms('form_submit', {
        form_name: formName,
        ...properties
    }, properties.page_stage || 'activation');
};

/**
 * Track errors
 */
export const trackError = (errorData = {}) => {
    trackToAllPlatforms('error_occurred', {
        error_type: errorData.type,
        error_message: errorData.message,
        error_location: errorData.location,
        user_id: errorData.userId
    }, errorData.page_stage || 'activation');
};

/**
 * Identify user (set user properties)
 */
export const identifyUser = (userData = {}) => {
    const { posthog, clarity } = initializeTracking();

    if (posthog && typeof posthog.identify === 'function' && userData.userId) {
        posthog.identify(userData.userId, {
            email: userData.email,
            name: userData.name,
            created_at: userData.createdAt,
            plan: userData.plan || 'free'
        });
        console.log('[PostHog] User identified:', userData.userId);
    } else if (!posthog) {
        console.warn('[PostHog] Not available for identify');
    }

    if (clarity && userData.userId) {
        clarity('identify', userData.userId, {
            email: userData.email,
            plan: userData.plan || 'free'
        });
    }
};
