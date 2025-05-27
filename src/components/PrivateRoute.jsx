import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const token = Cookies.get("token");
  const location = useLocation();

  // // If user is authenticated and tries to access login/verify-otp, redirect to applications
  // if (
  //   (isAuthenticated || token) &&
  //   (location.pathname === "/login" || location.pathname === "/verify-otp")
  //   // ||
  //   // location.pathname === "/applications"
  // ) {
  //   return <Navigate to="/applications" replace />;
  // }

  // For other routes, check authentication
  return isAuthenticated || token ? (
    children
  ) : (
    <Navigate to="https://applygenius.ai/" replace />
  );
};

export default PrivateRoute;
