import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button, Card, Typography, Spin, message } from "antd";
import {
  CheckCircleOutlined,
  DownloadOutlined,
  DashboardOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { motion } from "framer-motion";
import { getAxios } from "../../api/axiosInstance";
import {
  setPaymentHistory,
  setShowPricing,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";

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

  console.log(subscriptionDetails, "check subscription details", planDetails);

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
                  style={{ color: "#666", fontSize: "14px" }}
                >
                  Your payment has been successfully processed.
                </Text>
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
                          label: "Payment Time",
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
                              index !== 3 ? "1px solid #d9d9d9" : "none",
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
                        className="w-full max-w-[320px] h-11 text-sm font-medium rounded-lg shadow-md transition-all duration-300 hover:brightness-105"
                        style={{
                          backgroundColor: "#1890ff",
                          border: "none",
                        }}
                      >
                        Back to Applications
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
