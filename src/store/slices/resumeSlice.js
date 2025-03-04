import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Create async thunk for resume parsing
export const parseResume = createAsyncThunk(
  'resume/parseResume',
  async (formData) => {
    const response = await axios.post('https://api.bolt.ai/v1/parse-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
);

const initialState = {
  jobTitle: null,
  extractedDetails: null,
  isLoading: false,
  error: null,
  showUploadModal: false,
  showSignUpKit: false,
  showFullScreenModal: false,
};

const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {
    setShowUploadModal: (state, action) => {
      state.showUploadModal = action.payload;
      if (!action.payload) {
        state.error = null;
      }
    },
    setShowFullScreenModal: (state, action) => {
      state.showFullScreenModal = action.payload;
    },
    setShowSignUpKit: (state, action) => {
      state.showSignUpKit = action.payload;
    },
    resetState: (state) => {
      return initialState;
    },
    updateExtractedDetails: (state, action) => {
      state.extractedDetails = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(parseResume.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(parseResume.fulfilled, (state, action) => {
        state.isLoading = false;
        state.jobTitle = action.payload.jobTitle;
        state.extractedDetails = action.payload.details;
        state.showUploadModal = false;
        state.showFullScreenModal = true;
      })
      .addCase(parseResume.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message;
      });
  },
});

export const {
  setShowUploadModal,
  setShowFullScreenModal,
  setShowSignUpKit,
  resetState,
  updateExtractedDetails
} = resumeSlice.actions;

export default resumeSlice.reducer;