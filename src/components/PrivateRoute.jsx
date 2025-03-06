import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const token = Cookies.get("token");

  return isAuthenticated || token ? children : <Navigate to="/" />;
};

export default PrivateRoute;
