import { configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage"; // uses localStorage
import { persistStore, persistReducer } from "redux-persist";

// Reducers
import authReducer from "./slices/authSlice";
import applicationKitReducer from "./slices/applicationKitSlice";
import resumeReducer from "./slices/resumeSlice";
import landingReducer from "./slices/landingSlice";
import subscriptionReducer from "./slices/subscriptionSlice";

// Define unique persist configs for each slice
const authPersistConfig = {
  key: "auth",
  storage,
};

const applicationKitPersistConfig = {
  key: "applicationKit",
  storage,
};

const resumePersistConfig = {
  key: "resume",
  storage,
};

const landingPersistConfig = {
  key: "landing",
  storage,
};

const subscriptionPersistConfig = {
  key: "subscription",
  storage,
};

// Wrap reducers with persistReducer
const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);
const persistedApplicationKitReducer = persistReducer(applicationKitPersistConfig, applicationKitReducer);
const persistedResumeReducer = persistReducer(resumePersistConfig, resumeReducer);
const persistedLandingReducer = persistReducer(landingPersistConfig, landingReducer);
const persistedSubscriptionReducer = persistReducer(subscriptionPersistConfig, subscriptionReducer);

// Create the store
export const store = configureStore({
  reducer: {
    auth: persistedAuthReducer,
    applicationKit: persistedApplicationKitReducer,
    resume: persistedResumeReducer,
    landing: persistedLandingReducer,
    subscription: persistedSubscriptionReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // recommended for redux-persist
    }),
});

// Create persistor
export const persistor = persistStore(store);
