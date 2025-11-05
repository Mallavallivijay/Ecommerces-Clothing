import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router-dom";
import { useState } from "react";
import toast, { Toaster } from 'react-hot-toast';
import  ProtectedRoute from"./Components/Authorization/ProtectedRoutes.jsx"
// Common
import Footer from "./Components/Footer";
import UserNavbar from "./Components/UserNavbar";
import Unauthorized from "./Components/Authorization/UnautorizedAccess.jsx";


// Admin Layout & Pages
import Navbar from "./Components/ADMIN/Dashboard/Navbar";
import Sidebar from "./Components/ADMIN/Dashboard/Sidebar";
import AdminDashboard from "./Components/ADMIN/Dashboard/AdminDashboard";
import ProfileSetting from "./Components/ADMIN/Profile/ProfileSettings";
import ProductList from "./Components/ADMIN/Product Management/ProductList";
import AddProduct from "./Components/ADMIN/Product Management/AddProduct";
import Finance from "./Components/ADMIN/Finance/Finance";
import Category from "./Components/ADMIN/Product Management/Category";
import Customers from "./Components/ADMIN/Customers";
import Banners from "./Components/ADMIN/Banners";
import DeliveryManagement from "./Components/ADMIN/DeliveryManagement/DeliveryManagement";
import OrderManagement from "./Components/OrderManagement/OrderManagement";

// Admin Auth
import AdminLogin from "./Components/Authentication/AdminLogin";

// User Pages & Auth
import UserLogin from "./Components/Authentication/UserLogin";
import OtpVerification from "./Components/Authentication/OtpVerification";
import ForgotPassword from "./Components/Authentication/ForgotPassword";
import SetNewPassword from "./Components/Authentication/SetNewPassword";
import Home from "./Components/USER/Home";
// import Products from "./Components/USER/Products";
import BuyProduct  from "./Components/USER/BuyProduct";
import PersonalInfo from "./Components/USER/UserProfile/PersonalInfo";
import { CheckCheckIcon } from "lucide-react";
import CheckoutCart from "./Components/USER/CheckoutCart";
import AddressCheckout from "./Components/PaymentPage/PaymentCheckout";
import PaymentCheckout from "./Components/PaymentPage/Payment";

import UserRegisration from "./Components/Authentication/UserRegisration";
import Productsview from "./Components/ADMIN/Product Management/Productsview";
import ProductsView from "./Components/ADMIN/Product Management/ProductView";
import TermsOfUse from "./Components/Policies/TermsofUse";
import PrivacyPolicy from "./Components/Policies/PrivacyPolicy";
import ReturnRefundPolicy from "./Components/Policies/ReturnRefundPolicy";

import AddAddress from "./Components/USER/UserProfile/AddAddress";
// import AddAddress from "./Components/USER/User Profile/AddAddress";

import OrderConfirmed from "./Components/PaymentPage/OrderConfirmed";
import { ProductsPage } from "./Components/USER/Products";
import QrScanPage from "./Components/PaymentPage/QRScanPage";
import Scroller from "./Components/Services/Scroller.jsx";




function AppContent() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userType, setUserType] = useState("admin"); // manually controlled
  const pathname = location.pathname;
  const showScroller = pathname === "/" || pathname === "/products";

  // Admin layout condition
  const isAdmin = pathname.startsWith("/admin") && userType === "admin";

  // Show UserNavbar only for user pages (not admin)
  const showUserNavbar =
    !pathname.startsWith("/admin") &&
    !["/login/admin", "/user-login", "/otp-verification", "/forgot-password", "/setnewpassword","/user-registration","/terms-of-use","/privacy-policy","/return-refund-policy"].includes(pathname);

  // Hide Footer ONLY for these 3 paths
  const hideFooterPaths = ["/login/admin", "/forgot-password", "/setnewpassword","/user-registration"];
  const showFooter = !isAdmin && !hideFooterPaths.includes(pathname);
  console.log(toast)

  return (
    <>
     <Toaster /> 
      {/* Admin Layout */}
      {isAdmin && (
        <>
          <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
        </>
      )}

       {/* Show Scroller only on Home page */}
      {showScroller && <Scroller />}

      {/* Show User Navbar */}
      {showUserNavbar && <UserNavbar />}

      {/* Page Content */}
      <div className={`${isAdmin ? "md:ml-64 pt-20" : ""} px-4 pt-4 transition-all duration-300`}>
        <Routes>
          {/* User Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/user-login" element={<UserLogin setUserType={setUserType} />} />
          <Route path="/otp-verification" element={<OtpVerification />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/setnewpassword" element={<SetNewPassword />} />       
          <Route path="/user-registration" element={<UserRegisration/>} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/terms-of-use" element={<TermsOfUse />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/return-refund-policy" element={<ReturnRefundPolicy />} />

          <Route path="/products" element={<ProductsPage/>} />
          <Route path="/buy-product/:productId" element={<BuyProduct/>} />
          <Route path="/personal-info" element={<PersonalInfo />} />           
          <Route path="/checkout/cart" element={<CheckoutCart/>} />
          <Route path="/checkout/cart/paymentpage" element={<PaymentCheckout/>} />
          <Route path="/personalinfo/:section" element={<PersonalInfo/>} />
          <Route path="/personalinfo/address/add" element={<AddAddress />} />        
          <Route path="/checkout/cart/address" element={<AddressCheckout/>} />
          <Route path="/checkout/cart/payment" element={<PaymentCheckout/>} />
          <Route path="/checkout/cart/payment/QrScanmethod" element={<QrScanPage/>} />        
          <Route path="/order-success" element={<OrderConfirmed/>} />


         


          {/* Admin Auth */}
          <Route path="/login/admin" element={<AdminLogin setUserType={setUserType} />} />

          {/* Admin Routes */}
         <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/profile-settings" element={<ProfileSetting />} />
          <Route path="/admin/category" element={<Category />} />
          <Route path="/admin/product-list" element={<ProductList />} />
          <Route path="/admin/addproduct" element={<AddProduct />} />
          <Route path="/admin/addproduct/:productId/view" element={<ProductsView />} />
          <Route path="/admin/addproduct/:productId/edit" element={<AddProduct />} />
          <Route path="/admin/productdetails/view" element={<Productsview />} />
          <Route path="/admin/delivery-management" element={<DeliveryManagement />} />
          <Route path="/admin/order-management" element={<OrderManagement />} />
          <Route path="/admin/customers" element={<Customers />} />
          <Route path="/admin/finance" element={<Finance />} />
          <Route path="/admin/banners-settings" element={<Banners />} />
          </Route>
        </Routes>
      </div>

      {/* Show Footer */}
      {showFooter && <Footer />}
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
