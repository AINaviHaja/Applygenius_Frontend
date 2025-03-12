import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import { getAxios } from "../../api/axiosInstance";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const data = { email };

    getAxios("Forgotpassword", "post", data, false)
      .then(() => {
        message.success("OTP sent to email");
        navigate("/reset-password", { state: { email } });
      })
      .catch(() => {
        message.error("Email not found");
      })
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 space-y-6 bg-white shadow-md rounded-md">
        <h2 className="text-xl font-bold text-center">Forgot Password</h2>
        <form onSubmit={handleForgotPassword}>
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full p-2 border rounded-md"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded-md mt-3"
          >
            {isLoading ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
        <p className="text-center text-sm">
          Remembered your password?{" "}
          <a href="/signin" className="text-blue-600">
            Sign In
          </a>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
