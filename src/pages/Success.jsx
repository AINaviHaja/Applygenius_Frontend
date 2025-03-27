import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button, Card, Typography, Spin, message } from "antd";
import {
  CheckCircleOutlined,
  DownloadOutlined,
  DashboardOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { color, motion } from "framer-motion";
import { getAxios } from "../../api/axiosInstance";
import {
  setPaymentHistory,
  setShowPricing,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import Confetti from "react-confetti";
import { Bars3Icon } from "@heroicons/react/24/outline";

const { Title, Text } = Typography;

export const Success = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [details, setDetails] = useState("");
  const dispatch = useDispatch();
  const userid = Cookies.get("userid");
  const { subscriptionDetails } = useSelector((state) => state.subscription);
  const { planDetails } = useSelector((state) => state.landing);
//   console.log(subscriptionDetails, "check subscription details", planDetails);

  // Window size for confetti
  const useWindowSize = () => {
    const [size, setSize] = useState({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    useEffect(() => {
      const handleResize = () => {
        setSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      };

      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, []);

    return size;
  };
  const { width, height } = useWindowSize();

  const sendSessionToWebhook = async () => {
    // const params = new URLSearchParams(location.search);
    // const sessionId = params.get("session_id");

    // if (!sessionId) {
    //   message.error("No session ID found in the URL.");
    //   setError(true);
    //   setLoading(false);
    //   return;
    // }

    // const postdata = { session_id: sessionId };

    try {
      // await getAxios(
      //   `thank-you?session_id=${sessionId}`,
      //   "post",
      //   postdata,
      //   false
      // )
      //   .then((res) => {
      //     console.log(res, "check thank you response");
      //     setDetails(res?.[0]);
      //   })
      //   .catch((e) => {
      //     console.log(e);
      //     setDetails("");
      //   });

      await Promise.all([
        getAxios("Gethistory", "post", { userId: userid }, false)
          .then((res) => dispatch(setPaymentHistory(res)))
          .catch((e) => console.log(e)),

        getAxios("sub_user_details", "post", { userId: userid }, false)
          .then((res) => dispatch(setSubscriptionDetails(res?.[0])))
          .catch((e) => console.log(e)),
      ]);
    } catch (error) {
      console.error("API call failed:", error);
      message.error("Failed to verify payment.");
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    sendSessionToWebhook();
  }, []);

  const handleBack = () => {
    sendSessionToWebhook();
    navigate("/applications");
    dispatch(setShowPricing(false));
  };

  const handleDownload = () => {
    message.success("Receipt downloaded successfully!");
  };
  const subAmount =
    (planDetails?.length > 0 &&
      planDetails?.filter(
        (x) => x.pricingId == subscriptionDetails?.plan_id
      )?.[0]?.unitAmount) ||
    "0";
  // console.log(planDetails, "check plan details");
  const planAmount =
    (planDetails?.length > 0 &&
      planDetails?.find((x) => x.pricingId == subscriptionDetails?.plan_id)
        ?.unitAmount) ||
    "";

  const planName =
    (planDetails?.length > 0 &&
      planDetails?.find((x) => x.pricingId == subscriptionDetails?.plan_id)
        ?.pricingName) ||
    "";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#fff",
        overflow: "hidden",
        position: "relative",
        padding: "20px",
      }}
    >
      {/* 🎉 Confetti on Success */}
      {!loading && !error && (
        <Confetti width={width} height={height} numberOfPieces={60} />
      )}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <Card
          style={{
            maxWidth: "420px",
            height: "auto",
            minHeight: "350px",
            textAlign: "center",
            padding: "25px",
            borderRadius: "12px",
            boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
            background: "#fff",
            color: "#333",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "20px",
              background: "#fff",
              clipPath:
                "polygon(0 100%, 100% 100%, 100% 0, 0 0, 10% 60%, 20% 0, 30% 60%, 40% 0, 50% 60%, 60% 0, 70% 60%, 80% 0, 90% 60%, 100% 0)",
            }}
          />
          <div className="flex flex-col items-center justify-center w-full mb-4">
            {/* Logo */}
            <div className="flex items-center justify-center">
              <a className="flex items-center">
                <svg
                  className="h-9 w-9" 
                  viewBox="0 0 100 100"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#E442FC"
                    strokeWidth="5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="25"
                    fill="none"
                    stroke="#0C98EE"
                    strokeWidth="5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="12"
                    fill="none"
                    stroke="#19DA08"
                    strokeWidth="5"
                  />
                </svg>
                <span className="ml-2 text-2xl font-bold text-gray-900">
                  ApplyGenius<span className="text-[#E442FC]">.ai</span>
                </span>
              </a>
            </div>
          </div>

          {
            // loading ? (
            //   <motion.div
            //     initial={{ opacity: 0, scale: 0.9 }}
            //     animate={{ opacity: 1, scale: 1 }}
            //     transition={{ duration: 0.6, ease: "easeOut" }}
            //     style={{
            //       display: "flex",
            //       flexDirection: "column",
            //       alignItems: "center",
            //       justifyContent: "center",
            //       height: "250px",
            //     }}
            //   >
            //     <Spin size="large" />

            //     <Text
            //       style={{
            //         marginTop: "20px",
            //         color: "#555",
            //         fontSize: "16px",
            //         fontWeight: 500,
            //       }}
            //     >
            //       Verifying your payment...
            //     </Text>
            //   </motion.div>
            // )
            // :
            error ? (
              <>
                <CloseCircleOutlined
                  style={{ fontSize: "55px", color: "#ff4d4f" }}
                />
                <Title level={4} style={{ color: "#333", marginTop: "10px" }}>
                  Payment Verification Failed
                </Title>
                <Text
                  type="secondary"
                  style={{ color: "#666", fontSize: "14px" }}
                >
                  There was an issue verifying your payment.
                </Text>
              </>
            ) : (
              <>
                <CheckCircleOutlined
                  style={{ fontSize: "55px", color: "#52c41a" }}
                />
                <Title level={4} style={{ color: "#333", marginTop: "10px" }}>
                  Payment Success!
                </Title>
                <Text
                  type="secondary"
                  style={{
                    color: "#666",
                    fontSize: "14px",
                    whiteSpace: "nowrap",
                    marginBottom: "28px",
                  }}
                >
                  {/* 🎉 Welcome aboard, Your <b>subscription</b> is now active. */}
                  🏅 You are now subscribed to the{" "}
                  <strong style={{ color: "#000000" }}>
                    {/* {planDetails?.[1]?.pricingName?.split("(")[0].trim()} */}
                    {planName?.replace(/\s*\(.*?\)/g, "")}
                  </strong>{" "}
                  plan.
                </Text>
                {/* <p className="text-lg mt-2 text-gray-600"></p> */} <br />
                {/* <Text
                  type="secondary"
                  style={{ color: "#888", fontSize: "14px",marginTop:"12px" }}
                >
                  Your payment has been successfully processed.
                </Text> */}
                {loading ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "250px",
                    }}
                  >
                    <Spin size="large" />

                    {/* <Text
                      style={{
                        marginTop: "20px",
                        color: "#555",
                        fontSize: "16px",
                        fontWeight: 500,
                      }}
                    >
                      Verifying your payment...
                    </Text> */}
                  </motion.div>
                ) : (
                  <>
                    {planAmount && (
                      <div style={{ marginTop: "15px" }}>
                        <Text
                          strong
                          style={{ fontSize: "15px", color: "#666" }}
                        >
                          Total Payment
                        </Text>
                        <div
                          style={{
                            fontSize: "24px",
                            fontWeight: "bold",
                            color: "#333",
                          }}
                        >
                          {"$"} {planAmount}
                        </div>
                      </div>
                    )}

                    <div
                      style={{
                        background: "#fcfcfc",
                        padding: "15px",
                        borderRadius: "8px",
                        marginTop: "25px",
                        boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      {[
                        // { label: "Plan Name", value: details?.planName },
                        {
                          label: "Paid Date",
                          value: new Date(
                            subscriptionDetails?.billing_start_date
                          ).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",

                            timeZone: "Asia/Kolkata",
                          }),
                        },
                        // {
                        //   label: "Next Billing Date",
                        //   value: new Date(details?.next_billing_date).toLocaleString(
                        //     "en-IN",
                        //     {
                        //       day: "2-digit",
                        //       month: "long",
                        //       year: "numeric",
                        //       hour: "2-digit",
                        //       minute: "2-digit",
                        //       hour12: true,
                        //       timeZone: "Asia/Kolkata",
                        //     }
                        //   ),
                        // },
                        {
                          label: "Next Billing Date",
                          value: new Date(
                            subscriptionDetails?.next_billing_date
                          ).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",

                            timeZone: "Asia/Kolkata",
                          }),
                        },
                      ].map((item, index) => (
                        <div
                          key={index}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "10px 0",
                            borderBottom:
                              index !== 1 ? "1px solid #d9d9d9" : "none",
                          }}
                        >
                          <Text
                            type="secondary"
                            style={{ color: "#666", fontSize: "14px" }}
                          >
                            {item.label}
                          </Text>
                          <Text style={{ color: "#333", fontWeight: "bold" }}>
                            {item.value}
                          </Text>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-center mt-6">
                      <Button
                        type="primary"
                        icon={<DashboardOutlined />}
                        onClick={handleBack}
                        className="w-full max-w-[320px] h-11 text-white text-sm font-medium rounded-lg shadow-md transition-all duration-300"
                      >
                        Back to Dashboard
                      </Button>
                    </div>
                  </>
                )}
              </>
            )
          }
        </Card>
      </motion.div>
    </div>
  );
};
