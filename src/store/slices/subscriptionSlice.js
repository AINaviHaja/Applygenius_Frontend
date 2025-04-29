import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    showPricing: "",
    subscriptionDetails: [],
    paymentHistory: [],
    showPayment: false
};

const subscriptionSlice = createSlice({
    name: 'subscription',
    initialState,
    reducers: {

        setShowPricing: (state, action) => {
            state.showPricing = action.payload;
        },
        setSubscriptionDetails: (state, action) => {
            state.subscriptionDetails = action.payload;
        },
        setPaymentHistory: (state, action) => {
            state.paymentHistory = action.payload;
        },
        setShowPayment: (state, action) => {
            state.showPayment = action.payload;
        },
        resetSubscription: (state) => {
            state.showPayment = false;
            state.showPricing = false;
        },

    },
});

export const {
    setShowPricing, setSubscriptionDetails, setPaymentHistory, setShowPayment, resetSubscription
} = subscriptionSlice.actions;
export default subscriptionSlice.reducer;
