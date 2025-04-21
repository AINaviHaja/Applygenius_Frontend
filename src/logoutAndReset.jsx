import Cookies from "js-cookie";
import { persistor, store } from "./store/store";

// Clears cookies, Redux state, and reloads the app
export const logoutAndReset = () => {
  // 🔒 Clear auth cookies
  Cookies.remove("token");
  Cookies.remove("userid");
  Cookies.remove("role");

  // 🔄 Clear persisted Redux state
  persistor.purge(); // clears redux-persist storage
  //   store.dispatch({ type: "RESET_ALL" }); // optional: also reset non-persisted slices

  // ✅ Reload or redirect to login
  window.location.href = "/signin";
};
