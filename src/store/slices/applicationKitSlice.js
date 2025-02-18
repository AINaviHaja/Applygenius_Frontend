import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoading: false,
  data: null,
  error: null,
  showModal: false,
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
    resetData: (state) => {
      state.data = null;
      state.error = null;
      state.isLoading = false;
      state.showModal = false;
    },
  },
});

export const { setLoading, setData, setError, resetData, setShowModal } = applicationKitSlice.actions;
export default applicationKitSlice.reducer;