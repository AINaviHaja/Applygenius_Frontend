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
        position: "fixed",
        inset: 0,
        backgroundColor: "#ffffff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        padding: "24px",
      }}
    >
      {!loading && !error && (
        <Confetti width={width} height={height} numberOfPieces={90} />
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{
          width: "100%",
          maxWidth: "680px",
          maxHeight: "calc(100vh - 48px)", // Keeps top and bottom breathing room
          // overflowY: "auto", // Scroll only if needed
          // padding: "20px 0",
        }}
      >
        <Card
          style={{
            margin: "0 auto",
            padding: "32px",
            borderRadius: "18px",
            boxShadow: "0 16px 32px rgba(0,0,0,0.08)",
            background: "#fff",
            textAlign: "center",
          }}
        >
          {/* Logo */}
          <div className="flex items-center justify-center mb-4">
            <svg className="h-9 w-9" viewBox="0 0 100 100">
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
          </div>

          {!error ? (
            <>
              <CheckCircleOutlined
                style={{
                  fontSize: "60px",
                  color: "#12B76A",
                  marginBottom: "8px",
                }}
              />
              <Title
                level={4}
                style={{ color: "#1f2937", marginBottom: "8px" }}
              >
                Payment Success!
              </Title>

              {/* Combined Motivational Section */}
              <div
                style={{
                  marginTop: "8px",
                  marginBottom: "12px",
                  fontSize: "15px",
                  color: "#374151",
                  padding: "0 16px",
                  lineHeight: "1.6",
                }}
              >
                <Text>
                  🏅 You're now subscribed to the{" "}
                  <strong>ApplyGenius Pro</strong> plan.
                </Text>

                <Text>
                  🚀 Your job search just got smarter — let{" "}
                  <strong>ApplyGenius</strong> handle the hard work while{" "}
                  <strong>you shine</strong>.
                </Text>
              </div>

              {/* Total Payment */}
              {planAmount && (
                <div style={{ marginTop: "16px" }}>
                  <Text style={{ fontSize: "14px", color: "#6b7280" }}>
                    Total Payment
                  </Text>
                  <div
                    style={{
                      fontSize: "26px",
                      fontWeight: "bold",
                      color: "#111827",
                      marginTop: "4px",
                    }}
                  >
                    ${planAmount}
                  </div>
                </div>
              )}

              {/* Dates in One Line */}
              {/* <div
                style={{
                  marginTop: "20px",
                  fontSize: "14px",
                  color: "#374151",
                  background: "#f9fafb",
                  borderRadius: "10px",
                  padding: "12px 16px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <span style={{ marginRight: "12px" }}>
                  📅 <strong>Paid:</strong>{" "}
                  {new Date(
                    subscriptionDetails?.billing_start_date
                  ).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </span>
                <span>
                  💳 <strong>Next Billing:</strong>{" "}
                  {new Date(
                    subscriptionDetails?.next_billing_date
                  ).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </span>
              </div> */}

              {/* Benefits Section */}
              <div
                style={{
                  background: "#f3f4f6",
                  borderRadius: "10px",
                  padding: "20px",
                  marginTop: "30px",
                  textAlign: "left",
                }}
              >
                <Title
                  level={5}
                  style={{
                    marginBottom: "10px",
                    fontSize: "16px",
                    color: "#111827",
                  }}
                >
                  ✅ ApplyGenius Pro includes:
                </Title>
                <ul
                  style={{
                    paddingLeft: "18px",
                    fontSize: "14px",
                    color: "#374151",
                    lineHeight: "1.8",
                  }}
                >
                  <li>✔ Unlimited AI-powered CV tailoring</li>
                  <li>✔ One-click customization to any job description</li>
                  <li>✔ Personalized cover letters & follow-ups</li>
                  <li>✔ Skill match insights & keyword analysis</li>
                  <li>✔ ATS-optimized CV templates</li>
                </ul>
              </div>

              {/* CTA */}
              <div className="flex justify-center mt-6">
                <Button
                  type="primary"
                  icon={<DashboardOutlined />}
                  onClick={handleBack}
                  className="w-full max-w-[360px] h-11 text-white text-sm font-semibold rounded-xl shadow-md transition-transform duration-300 hover:scale-105"
                  style={{
                    background: "linear-gradient(to right, #6B5BFA, #AA5CF0)",
                    border: "none",
                  }}
                >
                  Start Applying for Jobs
                </Button>
              </div>
            </>
          ) : (
            <>
              <CloseCircleOutlined
                style={{ fontSize: "58px", color: "#ff4d4f" }}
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
          )}
        </Card>
      </motion.div>
    </div>
  );
};
