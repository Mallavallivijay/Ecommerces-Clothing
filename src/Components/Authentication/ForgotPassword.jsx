import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../Services/axiosInstance';
import { toast } from 'react-hot-toast';
import Logo from "../../assets/Final Logo.png"

const ForgotPassword = () => {
  const [otp, setOtp] = useState(new Array(6).fill(''));
  const [showOtpSection, setShowOtpSection] = useState(false); // controls OTP visibility
  const [timer, setTimer] = useState(60); //   resend timer
  const [phoneNumber, setPhoneNumber] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let interval;
    if (showOtpSection && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [showOtpSection, timer]);

  const handleSearchClick = async (e) => {
    e.preventDefault(); // Prevent form submission reload
    if (!phoneNumber) return; 
    try {
      const respone = await axiosInstance.post(`authentication/forgot-password`, { phoneNumber });
      if (respone.status === 200) {
        toast.success("OTP has been sent to your registered whatsapp number");
        setShowOtpSection(true);
        // navigate('/otp-verification',{state:{phoneNumber}});
        setTimer(60);
      }
    } catch (error) {
      const errorMessge = error.response.data?.message;
      toast.error(errorMessge);
    }
  };

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleSubmit = async(e) => {
    e.preventDefault();
    console.log('OTP Entered:', otp.join(''));
    // Add OTP validation logic here
    try {
      const response = await axiosInstance.post(`authentication/verify-otp`,{
        phoneNumber: phoneNumber,
        otp: otp.join('')
      })
      console.log(response.data);
    } catch (error) {
    const errorMessge = error.response.data?.message;
     toast.error(errorMessge);
    }
    navigate('/setnewpassword',{state:{phoneNumber}});
  };

  return (
    <div className="bg-gradient-to-b from-white to-pink-100 min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <img
          src={Logo}
          alt="Logo"
          className="h-16 sm:h-20 md:h-24 mx-auto mb-4"
        />

        <div className="bg-white rounded-xl shadow-lg w-full p-6 sm:p-8 md:p-10">
          <h2 className="text-center text-lg sm:text-xl md:text-2xl font-semibold">Forgot Password</h2>
          <p className="text-center text-sm text-gray-600 mt-1">Enter your credentials to recover your password</p>

          {/* Input for email/user ID */}
          <form onSubmit={handleSearchClick}>
            <input
              type="text"
              placeholder="Enter your phone number"
              className="w-full border border-gray-300 rounded-md px-4 py-2 mt-4 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
            <button
              type="submit"
              className="w-full bg-purple-700 text-white py-2 rounded-md hover:bg-purple-800 transition"
            >
              SEND OTP
            </button>
          </form>

        {showOtpSection && (
          <form onSubmit={handleSubmit}>
            <label className="text-sm text-gray-700 block mb-2 mt-4">Enter OTP</label>
            <div className="flex justify-center gap-2 sm:gap-3 md:gap-4 mb-4">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleChange(e, index)}
                  className="w-10 h-12 sm:w-12 sm:h-12 md:w-14 md:h-14 text-center text-lg sm:text-xl border rounded-md outline-none focus:ring-2 focus:ring-purple-500"
                />
              ))}
            </div>

            <p className="text-center text-sm text-purple-700 font-medium mb-4">
              Resend OTP in {timer}s
            </p>

            <button
              type="submit"
              className="w-full bg-purple-700 text-white py-2 rounded-md hover:bg-purple-800 transition"
            >
              Verify
            </button>
          </form>
        )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
