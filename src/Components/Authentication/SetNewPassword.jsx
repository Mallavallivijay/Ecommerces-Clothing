import { useState } from 'react';
import { useNavigate,useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import axiosInstance from '../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import Logo from "../../assets/Final Logo.png"

const SetNewPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const location = useLocation();
  const phoneNumber = location.state?.phoneNumber || ''; 
  console.log(phoneNumber);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const response = await axiosInstance.patch(`authentication/reset-password`, {
        phoneNumber: phoneNumber,
        newPassword: newPassword,
        confirmPassword: confirmPassword
      });
      console.log(response);
      if (response.status === 200) {
        toast.success('Password reset successfully');
        navigate('/login/admin');
      }
    } catch (error) {
      const errorMessge = error.response?.data?.message || "Something went wrong";
      toast.error(errorMessge);
    }
  };

  return (
    <div className="bg-gradient-to-b from-white to-pink-100 min-h-screen flex items-center justify-center px-4">
      <div className="absolute top-0">
        <img
        src={Logo}
        alt="Logo"
        className="h-40 mx-auto"
        />
      </div>
      <div className="bg-white rounded-md shadow-md w-full max-w-md p-20">
        <h2 className="text-xl font-semibold">Set New Password</h2>
        <p className="text-sm text-gray-600 mt-1">Set new credentials for the Login</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-sm text-gray-700 block mb-1">New Password</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border rounded-md px-3 py-2 pr-10 outline-none"
              />
              <span
                className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 block mb-1">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border rounded-md px-3 py-2 pr-10 outline-none"
              />
              <span
                className="absolute inset-y-0 right-3 flex items-center cursor-pointer"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-purple-700 text-white py-2 rounded hover:bg-purple-800"
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetNewPassword;
