import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { message } from "antd";
import { getAxios } from "../../api/axiosInstance";

const ResetPassword = () => {
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      message.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    const data = {
      email,
      OTP: otp,
      password: newPassword,
      conformpassword: confirmPassword,
    };

    getAxios("resetpassword", "post", data, false)
      .then(() => {
        message.success("Password reset successfully");
        navigate("/signin");
      })
      .catch(() => {
        message.error("Invalid OTP or password reset failed");
      })
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 space-y-6 bg-white shadow-md rounded-md">
        <h2 className="text-xl font-bold text-center">Reset Password</h2>
        <form onSubmit={handleResetPassword}>
          <input
            type="text"
            placeholder="Enter OTP"
            className="w-full p-2 border rounded-md"
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <input
            type="password"
            placeholder="New Password"
            className="w-full p-2 border rounded-md mt-3"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            className="w-full p-2 border rounded-md mt-3"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded-md mt-3"
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
