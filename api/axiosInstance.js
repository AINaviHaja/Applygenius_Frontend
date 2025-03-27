import axios from 'axios';
import Cookies from "js-cookie";

// Create an Axios instance
const api = axios.create({
  // baseURL: 'https://n8n.applygenius.ai/webhook/',
  baseURL: 'https://n8ndev.applygenius.ai/webhook/',

});

// Function to handle both GET (query params) and POST (body) requests
export const getAxios = async (endpoint, method, data, isMultipart = false) => {
  // console.log(data, 'data');
  try {
    const token = Cookies.get("token");
    const headers = {
      "Content-Type": isMultipart ? "multipart/form-data" : "application/json",
      ...(token && { Authorization: `Bearer ${token}` }), // Add token if available
    };
    // Handle GET requests properly (convert data to query parameters)
    const config = {
      method,
      url: endpoint,
      headers,
      data,
    };

    const response = await api(config);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export default api;
