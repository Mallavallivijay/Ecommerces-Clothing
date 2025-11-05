import { useState } from "react";
import { Link,useLocation } from "react-router-dom";
import {
  FiGrid,
  FiBox,
  FiTruck,
  FiShoppingCart,
  FiUsers,
  FiDollarSign,
  FiSettings,
  FiHeadphones,
  FiChevronDown,
  FiChevronUp,
  FiImage
} from "react-icons/fi";

export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);
  const location = useLocation();

  const isActive = (to) => location.pathname === to;

  // Close sidebar on mobile when a link is clicked
  const handleLinkClick = () => {
    if (window.innerWidth < 640 && setIsSidebarOpen) setIsSidebarOpen(false); // 640px = sm
  };

  return (
    <div
      className={`fixed left-0 top-0 w-64 h-screen bg-white shadow-lg z-40 transform transition-transform duration-300
      ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0`}
    >
      <div className="flex flex-col justify-between h-full py-6">
        <div>
          {/* Logo only on sm and above */}
          {/* <div className="hidden sm:flex items-center gap-2 px-6 mb-8">
            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full" />
            <span className="text-xl font-semibold text-gray-800">VARAHI</span>
          </div> */}

          <nav className="flex flex-col space-y-2 px-4 text-gray-700 mt-12">
            <SidebarItem icon={<FiGrid />} label="Dashboard" to="/admin/dashboard" isActive={isActive} onClick={handleLinkClick} />

            {/* Product Management with Dropdown */}
            <div>
              <button
                onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                className={`flex items-center w-full px-3 py-2 text-sm font-medium rounded ${
                  location.pathname.startsWith('/admin/category') ||
                  location.pathname.startsWith('/admin/product-list') ||
                  location.pathname.startsWith('/admin/inventory')
                    ? 'bg-indigo-600 text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <span className="flex items-center gap-2">
                  <FiBox />
                  Product Management
                </span>
                <span className="ml-auto">
                  {isProductDropdownOpen ? <FiChevronUp /> : <FiChevronDown />}
                </span>
              </button>

              {isProductDropdownOpen && (
                <div className="ml-6 mt-1 space-y-1 text-sm text-gray-600">
                  <SidebarItem label="Categories" to="/admin/category" isActive={isActive} onClick={handleLinkClick} />
                  <SidebarItem label="Products" to="/admin/product-list" isActive={isActive} onClick={handleLinkClick} />
                  {/* <SidebarItem label="Inventory" to="/admin/inventory" isActive={isActive} onClick={handleLinkClick} /> */}
                </div>
              )}
            </div>

            <SidebarItem icon={<FiTruck />} label="Delivery Management" to="/admin/delivery-management" isActive={isActive} onClick={handleLinkClick} />
            <SidebarItem icon={<FiShoppingCart />} label="Orders" to="/admin/order-management" isActive={isActive} onClick={handleLinkClick} />
            <SidebarItem icon={<FiUsers />} label="Customers" to="/admin/customers" isActive={isActive} onClick={handleLinkClick} />
            <SidebarItem icon={<FiDollarSign />} label="Finance" to="/admin/finance" isActive={isActive} onClick={handleLinkClick} />
            <SidebarItem icon={<FiImage />} label="Banners" to="/admin/banners-settings" isActive={isActive} onClick={handleLinkClick} />
            <SidebarItem icon={<FiSettings />} label="Setting" to="/admin/profile-settings" isActive={isActive} onClick={handleLinkClick} />
          </nav>
        </div>

        <div className="px-6 text-sm text-gray-500">
          <div className="flex items-center gap-2 mb-1">
            <FiHeadphones className="text-gray-700" />
            <span>contact us</span>
          </div>
          <p className="text-xs">info@rfchh.com</p>
        </div>
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, to, isActive, onClick }) {
  const active = isActive ? isActive(to) : false;

  return (
    <Link to={to} onClick={onClick}>
      <div
        className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer ${
          active ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100 text-gray-700'
        }`}
      >
        {icon && <span className="text-lg">{icon}</span>}
        <span className="text-sm font-medium">{label}</span>
      </div>
    </Link>
  );
}
