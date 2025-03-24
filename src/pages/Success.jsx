import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button, Card, Typography, Spin, message } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import axios from "axios";
import { getAxios } from "../../api/axiosInstance";
import {
  setPaymentHistory,
  setSubscriptionDetails,
} from "../store/slices/subscriptionSlice";
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";

const { Title, Text } = Typography;

export const Success = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const dispatch = useDispatch();
  const userid = Cookies.get("userid");

  const handleBack = () => {
    navigate("/applications"); // Navigate back to home
  };

  useEffect(() => {
    const sendSessionToWebhook = async () => {
      const params = new URLSearchParams(location.search);
      const sessionId = params.get("session_id");
      console.log(sessionId);
      if (!sessionId) {
        message.error("No session ID found in the URL.");
        setError(true);
        setLoading(false);
        return;
      }
      const postdata = {
        session_id: sessionId,
      };
      try {
        // const response =  await getAxios("thank-you?session_id=" + sessionId, "get", false)
        const response = getAxios(
          `thank-you?session_id=${sessionId}`,
          "post",
          postdata,
          false
        ).then(async (res) => {
          await getAxios("Gethistory", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setPaymentHistory(res));
            })
            .catch((e) => {
              console.log(e);
            });
          await getAxios("sub_user_details", "post", { userId: userid }, false)
            .then((res) => {
              dispatch(setSubscriptionDetails(res?.[0]));
            })
            .catch((e) => {
              console.log(e);
            });
          setTimeout(() => {
            navigate("/applications");
          }, 20000);
        });

        // if (response.status === 200) {
        //   message.success('Session ID sent successfully!');
        // } else {
        //   setError(true);
        // }
        console.log(response);
      } catch (error) {
        console.error("API call failed:", error);
        message.error("Failed to send session ID.");
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    sendSessionToWebhook();
  }, [location.search]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f0f2f5",
      }}
    >
      <Card
        style={{
          maxWidth: 480,
          textAlign: "center",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        {/* {loading ? (
          <Spin tip="Verifying payment..." size="large" />
        ) : error ? (
          <>
            <CloseCircleOutlined
              style={{ fontSize: "72px", color: "#ff4d4f" }}
            />
            <Title level={2} style={{ marginTop: "20px" }}>
              Payment Verification Failed
            </Title>
            <Text type="danger">
              There was an issue verifying your payment.
            </Text>
          </>
        ) : ( */}
        <>
          <CheckCircleOutlined style={{ fontSize: "72px", color: "#52c41a" }} />
          <Title level={2} style={{ marginTop: "20px" }}>
            Payment Successful!
          </Title>
          <Text type="secondary">
            Thank you for your payment. Your transaction has been successfully
            verified.
          </Text>
        </>
        {/* )} */}

        <div style={{ marginTop: "30px" }}>
          <Button type="primary" onClick={handleBack}>
            Back to Applications
          </Button>
        </div>
      </Card>
    </div>
  );
};
