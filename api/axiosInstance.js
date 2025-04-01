import axios from "axios";
import Cookies from "js-cookie";

// Create an Axios instance
const api = axios.create({
  baseURL: "https://n8ndev.applygenius.ai/webhook/",
});

// Function to handle both GET (query params) and POST (body) requests
export const getAxios = async (endpoint, method, data = {}, isMultipart = false, blob = false) => {
  console.log(blob, "blob check data");
  try {
    const token = Cookies.get("token");
    const headers = {
      "Content-Type": isMultipart ? "multipart/form-data" : "application/json",
      ...(token && { Authorization: `Bearer ${token}` }), // Add token if available
    };

    // Handle GET request properly
    const config = {
      method,
      url: endpoint,
      headers,
      ...(method === "GET" ? { params: data } : { data }), // Use 'params' for GET, 'data' for others
      ...(blob ? { responseType: "blob" } : {}), // Move responseType outside headers
    };

    const response = await api(config);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export default api;
