import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    planDetails: ""
};

const landingSlice = createSlice({
    name: 'landing',
    initialState,
    reducers: {

        setPlanDetails: (state, action) => {
            state.planDetails = action.payload;
        },

    },
});

export const {
    setPlanDetails
} = landingSlice.actions;
export default landingSlice.reducer;
