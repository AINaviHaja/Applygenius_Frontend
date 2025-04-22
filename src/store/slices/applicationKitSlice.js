import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoading: false,
  data: null,
  error: null,
  showModal: false,
  jobData: null,
  jobIsLoading: false,
  jobError: null,
  initialPopup: false,
  restrictEdit: false
};

const applicationKitSlice = createSlice({
  name: 'applicationKit',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
      if (action.payload) {
        state.data = null;
        state.error = null;
      }
    },
    setData: (state, action) => {
      state.data = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
      state.data = null;
    },
    setShowModal: (state, action) => {
      state.showModal = action.payload;
      if (!action.payload) {
        state.data = null;
        state.error = null;
        state.isLoading = false;
      }
    },
    setJobLoading: (state, action) => {
      state.jobIsLoading = action.payload;
      if (action.payload) {
        state.getJobData = null;
        state.jobError = null;
      }
    },
    setJobData: (state, action) => {
      state.jobData = action.payload;
      state.jobIsLoading = false;
      state.jobError = null;
    },
    setJobError: (state, action) => {
      state.jobError = action.payload;
      state.jobIsLoading = false;
      state.jobData = null;
    },
    resetData: (state) => {
      state.data = null;
      state.error = null;
      state.isLoading = false;
      state.showModal = false;
    },
    setInitialPopup: (state, action) => {
      state.initialPopup = action.payload
    },
    setRestrictEdit: (state, action) => {
      state.restrictEdit = action.payload
    },
    resetApplicationKit: (state) => {
      state.showModal = false;
      state.initialPopup = false;
    },

  },
});

export const {
  setLoading,
  setData,
  setError,
  resetData,
  setShowModal,
  setJobData,
  setJobError,
  setJobLoading,
  setInitialPopup,
  setRestrictEdit,
  resetApplicationKit
} = applicationKitSlice.actions;
export default applicationKitSlice.reducer;
