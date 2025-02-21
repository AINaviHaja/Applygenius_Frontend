import axios from "axios";

// Create an Axios instance
const api = axios.create({
    baseURL: "https://n8n.ytlabs.click/webhook/",
});

// Function to handle both GET (query params) and POST (body) requests
export const getAxios = async (endpoint, method, data, isMultipart = false) => {
    console.log(data, "data")
    try {
        const headers = isMultipart
            ? { "Content-Type": "multipart/form-data" }
            : { "Content-Type": "application/json" };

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
        console.error("API Error:", error);
        throw error;
    }
};

export default api;
