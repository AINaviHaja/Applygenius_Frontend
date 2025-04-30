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
  showFullScreenModal: false,
  profileInfo: "",
  initCvFileType: "",
  initextractedCVText: "",
  initFile: "",
  initResumeType: "",
  templateName: "",
  showAnalyzeScreenModal: false,
  analyzedData: null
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
    setShowAnalyzeScreenModal: (state, action) => {
      state.showAnalyzeScreenModal = action.payload;
    },
    resetState: (state) => {
      return initialState;
    },
    updateExtractedDetails: (state, action) => {
      state.extractedDetails = action.payload;
    },
    setProfileInfo: (state, action) => {
      state.profileInfo = action.payload;
    },
    setInitCvFileType: (state, action) => {
      state.initCvFileType = action.payload;
    },
    setInitextractedCVText: (state, action) => {
      state.initextractedCVText = action.payload;
    },
    setInitFile: (state, action) => {
      state.initFile = action.payload;
    },
    setInitResumeType: (state, action) => {
      state.initResumeType = action.payload;
    },
    setTemplateName: (state, action) => {
      state.templateName = action.payload;
    },
    setAnalyzedData: (state, action) => {
      state.analyzedData = action.payload;
    },
    resetResume: (state) => {
      state.showFullScreenModal = false;
      state.showAnalyzeScreenModal = false;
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
  resetState,
  setProfileInfo,
  updateExtractedDetails,
  setInitCvFileType,
  setInitextractedCVText,
  setInitFile,
  setInitResumeType,
  setTemplateName,
  resetResume,
  setShowAnalyzeScreenModal,
  setAnalyzedData
} = resumeSlice.actions;

export default resumeSlice.reducer;