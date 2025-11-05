import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import axiosInstance from "../Services/axiosInstance";
import { toast } from "react-hot-toast";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Logo from "../../assets/Final Logo.png"

const AdminLogin = () => {
  const [formData, setFormData] = useState({ phoneNumber: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {

    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.post(
        "authentication/login",
        {
          phoneNumber: formData.phoneNumber,
          password: formData.password,
        }
      );
      console.log(response);
      if(response.status === 201) {
        navigate("/admin/dashboard");
        const { token, role, id,phoneNumber,refreshToken } = response.data.data;
        localStorage.setItem("phoneNumber", phoneNumber);
        localStorage.setItem("id", id);
        localStorage.setItem("role", role);
        localStorage.setItem("token",token);
        localStorage.setItem("refreshToken",refreshToken);
      toast.success("Login successful!");
    } 
  }
    catch (err) {
      setError("Login failed. Please check your credentials.",err);
      setLoading(false);
      toast.error("Failed to load theme, using default.");
    }
    } 

  return (
    <div className="bg-gradient-to-b from-white to-pink-100 min-h-screen flex flex-col items-center justify-center px-4">
      <div className="mb-4 w-full flex justify-center">
        <img
          src={Logo}
          alt="Logo"
          className="h-20 sm:h-25 md:h-40"
        />
      </div>
      <div className="bg-white rounded-md shadow-md w-full max-w-md p-6 sm:p-10 md:p-12">
        <h2 className="text-xl font-semibold text-center">Admin Login</h2>
        <p className="text-sm text-gray-600 mt-1">
          Enter your credentials to access admin panel
        </p>

        <form role="form" onSubmit={handleSubmit} className="mt-4">
          <label className="text-sm text-gray-700">Phone Number</label>
          <input
            type="text"
            name="phoneNumber"

            placeholder="Enter Your phonenumber"
            value={formData.phoneNumber}

            onChange={handleChange}
            required
            className="w-full mt-1 px-3 py-2 border rounded outline-none"
          />

          <div className="flex justify-between mt-4">
            <label className="text-sm text-gray-700">Password</label>
            <span
              className="text-sm text-blue-600 cursor-pointer"
              onClick={() => navigate("/forgot-password")}
            >
              Forgot password?
            </span>
          </div>
         <div className="relative mt-1">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full mt-1 px-3 py-2 border rounded outline-none"
          />
          <span
              className="absolute right-3 top-2.5 text-gray-600 cursor-pointer"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
            </div>

          <button
            type="submit"
            className="w-full mt-5 bg-purple-700 text-white py-2 rounded hover:bg-purple-800"
            disabled={loading}
          >
            {loading ? "Logging in..." : "login"}
          </button>

          {error && (
            <p className="text-red-600 text-sm text-center mt-2">{error}</p>
          )}

          <p className="text-sm text-center mt-4 text-gray-700">
            if You need GoBack to Home{" "}
            <span
              className="text-blue-600 cursor-pointer"
              onClick={() => navigate("/")}
            >
              Click here
            </span>
          </p>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
