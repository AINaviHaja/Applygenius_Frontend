// src/components/GlobalInitializer.jsx
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAxios } from "../../api/axiosInstance";
import Cookies from "js-cookie";

import {
  setSubscriptionDetails,
  setPaymentHistory,
} from "../store/slices/subscriptionSlice";
import { setPlanDetails } from "../store/slices/landingSlice";
import { setUserProfileInfo } from "../store/slices/authSlice";

function GlobalInitializer() {
  console.log("initializer called");
  const dispatch = useDispatch();
  const hasInitialized = useRef(false);
  const userid = Cookies.get("userid");

  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const { userProfileInfo } = useSelector((state) => state.auth);
  const { planDetails } = useSelector((state) => state.landing);

  useEffect(() => {
    if (!userid || hasInitialized.current) return;
    hasInitialized.current = true;

    if (!userProfileInfo || Object.keys(userProfileInfo).length === 0) {
      getAxios("getprfile", "post", { userid }, false)
        .then((res) => {
          Cookies.set("role", res?.[0]?.role);
          dispatch(setUserProfileInfo(res?.[0]));
        })
        .catch(console.log);
    }

    if (!subscriptionDetails || Object.keys(subscriptionDetails).length === 0) {
      getAxios("sub_user_details", "post", { userId: userid }, false)
        .then((res) => {
          dispatch(setSubscriptionDetails(res?.[0]));
        })
        .catch(console.log);
    }

    if (!planDetails || planDetails.length === 0) {
      getAxios("getsubscription-v2", "get", false)
        .then((res) => {
          dispatch(setPlanDetails(res));
        })
        .catch(console.log);
    }

    getAxios("Gethistory", "post", { userId: userid }, false)
      .then((res) => {
        dispatch(setPaymentHistory(res));
      })
      .catch(console.log);
  }, [userid]);

  return null;
}

export default GlobalInitializer;
