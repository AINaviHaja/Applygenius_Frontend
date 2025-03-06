import { createSlice } from '@reduxjs/toolkit';
import Cookies from 'js-cookie'

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  isNewUser: true, // Added to track if user is new or existing
  onboardingComplete: false, // Added to track if onboarding is complete
  userProfileInfo: ""
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    setIsNewUser: (state, action) => {
      state.isNewUser = action.payload;
    },
    setOnboardingComplete: (state, action) => {
      state.onboardingComplete = action.payload;
    },
    setUserProfileInfo: (state, action) => {
      state.userProfileInfo = action.payload
    },
    setIsAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isNewUser = true;
      state.onboardingComplete = false;
      localStorage.clear();
      Cookies.remove("token");
      Cookies.remove("userid");
    },
  },
});

export const {
  setUser,
  setLoading,
  setError,
  logout,
  setIsNewUser,
  setOnboardingComplete,
  setUserProfileInfo,
  setIsAuthenticated
} = authSlice.actions;
export default authSlice.reducer;