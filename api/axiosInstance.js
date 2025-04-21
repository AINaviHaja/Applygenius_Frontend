import axios from "axios";
import Cookies from "js-cookie";
import { logoutAndReset } from "../src/logoutAndReset";

// Create an Axios instance
const api = axios.create({
  baseURL: "https://n8ndev.applygenius.ai/webhook/",
});

export const getAxios = async (endpoint, method, data = {}, isMultipart = false, blob = false) => {
  console.log(blob, "blob check data");
  try {
    const token = Cookies.get("token");
    const headers = {
      "Content-Type": isMultipart ? "multipart/form-data" : "application/json",
      ...(token && { Authorization: `Bearer ${token}` }), // Add token if available
    };

    const config = {
      method,
      url: endpoint,
      headers,
      ...(method === "GET" ? { params: data } : { data }),
      ...(blob ? { responseType: "blob" } : {}),
    };

    const response = await api(config);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);

    // ✅ Auto logout on token expiration or 401
    if (
      error.response?.status === 401 ||
      error.response?.data?.message?.toLowerCase().includes("token")
    ) {
      logoutAndReset()
    }

    throw error;
  }
};

export default api;
