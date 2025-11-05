import { useState, useEffect } from "react";
import { FiSearch, FiShoppingCart, FiUser } from "react-icons/fi";
import { MdMenu, MdClose } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { PiSignInBold } from "react-icons/pi";
import axiosInstance from "./Services/axiosInstance";
import Logo from "../assets/Final Logo.png"

export default function UserNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  // const [logoUrl, setLogoUrl] = useState("");
  const navigate = useNavigate();
  const userId = localStorage.getItem("id");
  const cartItems = useSelector((state) => state.cart.items);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  
  const id = localStorage.getItem('id')
  
  // useEffect(() => {
  //   const fetchLogo = async () => {
  //     try {
  //       const res = await axiosInstance.get("/cloud/store-logo");
  //       if (res.data && res.data) {
  //         setLogoUrl(res.data.data);
  //       }
  //     } catch (err) {
  //       console.error("Error fetching logo:", err);
  //       setLogoUrl(""); // fallback if needed
  //     }
  //   };
  //   fetchLogo();
  // }, []);

  const handlenavigate = () => {

  const userId = localStorage.getItem("id");
  if (userId) {
    navigate(`/personalinfo/profile-info`); // you can change 'profile' to 'address' or any tab
  } else {
    navigate("/user-login");

  }
};
 const handleNavigateToCart =()=>{
  if(!userId){
    navigate("/user-login");
    return;
  }
    navigate("/checkout/cart");
  
 }
  return (
    <nav className="w-full bg-white shadow-lg shadow-gray-200 px-4 sm:px-8 py-2 flex items-center justify-between min-h-[72px]">
      {/* Left: Logo and Menu */}
      <div className="flex items-center gap-4">
        <Link to="/">
          <div className="text-pink-700 font-bold text-xl flex items-center">
            <img
              src={Logo}
              alt="Logo"
              className="h-20 w-auto mr-2"
            />
            {/* <span>KAMAKHYA</span> */}
          </div>
        </Link>

        <div className="hidden md:flex gap-6 text-gray-700 font-medium">
          {/* <Link to="/" className="text-black font-semibold">Home</Link> */}
          <Link className="text-black font-semibold " to="/products">
            {" "}
            Products
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <MdClose size={24} /> : <MdMenu size={24} />}
        </button>
      </div>

      {/* Center: Search Bar */}
      {/* <div className="hidden lg:flex items-center bg-gray-100 rounded-md px-3 py-2 w-96">
        <FiSearch className="text-gray-400 mr-2" />
        <input
          type="text"
          placeholder="Search"
          className="bg-transparent outline-none w-full text-sm"
        />
      </div> */}

      {/* Right: Icons and Sign In */}
      <div className="flex items-center gap-4">
        <button
          // onClick={() => navigate("/checkout/cart")}
          onClick={handleNavigateToCart}
          className="relative p-2 hover:bg-gray-100 rounded group"
        >
          <HiOutlineShoppingBag size={24} />
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 bg-pink-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {totalItems}
            </span>
          )}
          <span className="absolute left-1/2 -bottom-7 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition">
            Cart
          </span>
        </button>

        <button className="p-2 rounded-md hover:bg-gray-100 group relative">
          <FiUser size={22} onClick={handlenavigate}/>
          <span className="absolute left-1/2 -bottom-7 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition"
            onClick={handlenavigate}>
            Profile
          </span>
          

        </button>
{!id &&
 (
 <Link to="/user-login" className="text-sm font-medium text-gray-700 hover:text-black  sm:block group relative">
    <PiSignInBold size={24} />
    <span className="absolute left-1/2 -bottom-7 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition">
      Sign In
    </span>
  </Link>
 )
} 


     
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="absolute top-16 left-0 w-full bg-white border-t md:hidden">
          <div className="flex flex-col p-4 gap-3 text-gray-700 font-medium">
            {/* <a href="#" className="hover:text-black">Home</a> */}
            <Link className="text-black font-semibold " to="/products">
              {" "}
              Products
            </Link>

            {/* <div className="flex items-center gap-2 border-t pt-3">
              <FiUser />
              <span   onClick={handlenavigate}>Sign In</span>
            </div> */}
          </div>
        </div>
      )}
    </nav>
  );
}
