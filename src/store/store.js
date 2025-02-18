import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import applicationKitReducer from './slices/applicationKitSlice';
import resumeReducer from './slices/resumeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    applicationKit: applicationKitReducer,
    resume: resumeReducer,
  },
});