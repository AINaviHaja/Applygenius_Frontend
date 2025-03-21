import { configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage"; // Use localStorage for persistence
import { persistStore, persistReducer } from "redux-persist";
import authReducer from "./slices/authSlice";
import applicationKitReducer from "./slices/applicationKitSlice";
import resumeReducer from "./slices/resumeSlice";
import landingReducer from "./slices/landingSlice"
import subscriptionReducer from "./slices/subscriptionSlice"

// Define persist configuration
const persistConfig = {
  key: "root", // Key for storing in localStorage
  storage, // Use localStorage
};

// Wrap reducers with persistReducer
const persistedAuthReducer = persistReducer(persistConfig, authReducer);
const persistedApplicationKitReducer = persistReducer(
  persistConfig,
  applicationKitReducer
);
const persistedResumeReducer = persistReducer(persistConfig, resumeReducer);
const persistedLandingReducer = persistReducer(persistConfig, landingReducer);
const persistedSubscriptionReducer = persistReducer(persistConfig, subscriptionReducer);


// Create store with persisted reducers
export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    applicationKit: persistedApplicationKitReducer,
    resume: persistedResumeReducer,
    landing: persistedLandingReducer,
    subscription: persistedSubscriptionReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable serialization check for persistence
    }),
});

// Create persistor
export const persistor = persistStore(store);
