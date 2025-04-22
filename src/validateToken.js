import { jwtDecode } from "jwt-decode"; // ✅ named import
import Cookies from "js-cookie";

export const isTokenValid = () => {
    try {
        const token = Cookies.get("token");
        if (!token) return false;

        const decoded = jwtDecode(token); // decode the JWT
        const currentTime = Math.floor(Date.now() / 1000); // in seconds

        const exp = decoded?.exp;
        const iat = decoded?.iat;

        const FIVE_DAYS_IN_SECONDS = 5 * 24 * 60 * 60;

        // ✅ If exp is present, use it (standard JWT)
        if (exp && typeof exp === "number") {
            return exp > currentTime;
        }

        // ✅ If no exp, fallback to checking iat + 5 days
        if (iat && typeof iat === "number") {
            return currentTime < iat + FIVE_DAYS_IN_SECONDS;
        }

        return false; // invalid token format
    } catch (error) {
        console.warn("Invalid token:", error);
        return false;
    }
};
