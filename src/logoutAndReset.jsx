import Cookies from "js-cookie";
import { persistor, store } from "./store/store";
import { message } from "antd";
import { resetState as resetResume } from "./store/slices/resumeSlice";
import { resetData as resetApplicationKit } from "./store/slices/applicationKitSlice";
import {
  logout as logoutAuth,
  setUserProfileInfo,
} from "./store/slices/authSlice";
import { resetSubscription } from "./store/slices/subscriptionSlice";
import { setPlanDetails } from "./store/slices/landingSlice"; // manually reset landing slice

export const logoutAndReset = () => {
  try {
    // 🔥 Clear cookies
    Cookies.remove("token");
    Cookies.remove("userid");
    Cookies.remove("role");

    // 🔥 Clear persisted Redux store
    persistor.purge(); // Clears redux-persist stored data

    // 🔥 Dispatch manual resets to clean runtime Redux state immediately
    store.dispatch(logoutAuth()); // logout user & reset auth slice
    store.dispatch(resetResume()); // reset resume slice
    store.dispatch(resetApplicationKit()); // reset application kit
    store.dispatch(resetSubscription()); // reset subscription slice
    store.dispatch(setPlanDetails("")); // reset landing slice
    store.dispatch(setUserProfileInfo(""));

    // 🔥 Show message
    message.error("Token expired. Please login again!");

    // 🔥 Clear localStorage (optional - safe cleanup)
    localStorage.clear();

    // 🔥 Redirect to login page
    window.location.href = "/signin";
  } catch (error) {
    console.error("Logout failed:", error);
    message.error(
      "Something went wrong while logging out. Please refresh manually."
    );
  }
};
