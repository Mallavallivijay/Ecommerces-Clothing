import React, { useRef, useState, useEffect } from "react";
import { FiChevronDown, FiMenu, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../Services/axiosInstance";
import { toast } from "react-hot-toast";
import Logo from "../../../assets/Final Logo.png"; // Adjust the path as necessary
const Navbar = ({ toggleSidebar }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const phoneNumber = localStorage.getItem("phoneNumber");
  const [profileImage, setProfileImage] = useState("");
  console.log(phoneNumber);
  
  const toggleDropdown = () => setShowDropdown((prev) => !prev);
  const navigate = useNavigate();

  const fetchProfile = async () => {
    try {
      const res = await axiosInstance.get("/cloud/store-logo");
      if (res.data && res.data.data) {
        setProfileImage(res.data.data || ""); // change key if API has different name
      }
    } catch (error) {
      console.error("Error fetching profile image:", error);
    }
  };
  useEffect(() => {
  fetchProfile();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
const handleLogout = async() => {
  try {
    const response = await axiosInstance.post(`authentication/logout?phoneNumber=${encodeURIComponent(phoneNumber)}`);
    if (response.status === 200) {      
      localStorage.clear();
      navigate("/login/admin");
    }
  } catch (error) {
    toast.error("Logout failed. Please try again.",error);
  }
}
  return (
    <div className="fixed top-0 left-0 w-full right-0 z-50 flex justify-between items-center px-3 sm:px-5 py-3 bg-white shadow-md">
      <div className="flex items-center gap-2">
        {/* Hamburger only on small screens */}
        <button
          className="block sm:hidden"
          onClick={toggleSidebar}
          aria-label="Open sidebar"
        >
          <FiMenu className="w-7 h-7" />
        </button>
        <img
          src={Logo}
          alt="Logo"
          className="h-10 sm:h-10 w-auto"
        />
      </div>
      {/* Profile dropdown on the right */}
      <div className="relative" ref={dropdownRef}>
        <div
          className="flex items-center gap-1 pr-2 cursor-pointer"
          onClick={toggleDropdown}
        >
          <img
            src={profileImage ||  FiUser}
            alt="User"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover aspect-square"
          />
        </div>
        {showDropdown && (
          <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-2">
            <button className="w-full text-left px-4 py-2 hover:bg-gray-100 rounded-lg"
              onClick={() => navigate("/admin/profile-settings")}>
              My Profile
            </button>
            <button className="w-full text-left px-4 py-2 hover:bg-gray-100 rounded-lg"
              onClick={() => navigate("/terms-of-use")}>
              Terms of Use
            </button>
            <button className="w-full text-left px-4 py-2 hover:bg-gray-100 rounded-lg"
              onClick={() => navigate("/return-refund-policy")}>
              Privacy Policy
            </button>
            <button className="w-full text-left px-4 py-2 hover:bg-red-700 hover:text-white rounded-lg"
              onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;