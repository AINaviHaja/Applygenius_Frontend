import { Navigate } from "react-router-dom";
import Cookies from "js-cookie";

const FallbackRedirect = () => {
  const userId = Cookies.get("userid");
  return userId ? (
    <Navigate to="/applications" replace />
  ) : (
    <Navigate to="https://applygenius.ai/" replace />
  );
};

export default FallbackRedirect;
