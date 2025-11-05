import { useEffect, useState } from "react";
import { FaInstagram, FaFacebookF, FaWhatsapp, FaYoutube } from "react-icons/fa";
import axios from "axios";
import Logo from "../assets/Logo Loader.png"; // Adjust path as needed

const Footer = () => {
  const [social, setSocial] = useState({
    instagram: "#",
    facebook: "#",
    youtube: "#",
    whatsapp: "#",
  });

  const [profile, setProfile] = useState({
    mailId: "",
    businessName: "",
    address: "",
    contactNumber: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          "http://inspirecart-dev.gruhapandittuitions.com/ecommerce/api/adminProfile/basicData"
        );
        if (res.data && res.data.data) {
          setSocial({
            instagram: res.data.data.instagram || "#",
            facebook: res.data.data.facebook || "#",
            youtube: res.data.data.youtube || "#",
            whatsapp: res.data.data.whatsapp || "#",
          });
          setProfile({
            mailId: res.data.data.mailId || "",
            businessName: res.data.data.businessName || "",
            address: res.data.data.address || "",
            contactNumber: res.data.data.contactNumber || "",
          });
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };
    fetchProfile();
  }, []);

  return (
    <footer className="bg-gray-900 text-white px-6 py-10">
      {/* Top Section */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Left: Logo & Contact */}
        <div>
          <img
            src={Logo}
            alt="Kamakhya Silks Logo"
            className="h-20 w-auto mb-4"
          />
          <h1 className="text-lg font-semibold mb-3">{profile.businessName || "Kamakhya Silks"}</h1>
          <h2 className="text-lg font-semibold mb-3">Contact Details</h2>
          <p className="text-sm">{profile.mailId || "kamakhyasilks@gmail.com"}</p>
          {profile.contactNumber && (
            <p className="text-sm">{profile.contactNumber}</p>
          )}
          
          <p className="text-sm">{profile.address || "(Teachers Colony, Hastinapuram) Hyderabad, India - 500070"}</p>
        </div>

        {/* Middle: Policy */}
        <div className=" md:text-left">
          <h2 className="text-lg font-semibold mb-3">Policies</h2>
          <ul className="space-y-2">
            <li>
              <a href="/terms-of-use" className="hover:underline">Terms of Use</a>
            </li>
            <li>
              <a href="/privacy-policy" className="hover:underline">Privacy Policy</a>
            </li>
            <li>
              <a href="/return-refund-policy" className="hover:underline">Return & Refund Policy</a>
            </li>
          </ul>
        </div>

        {/* Right: Social Media */}
        <div className="md:text-right">
          <h2 className="text-lg font-semibold mb-3">Social Media</h2>
          <div className="flex md:justify-end gap-3">
            {social.instagram && social.instagram !== "#" && (
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-black rounded-full p-2 hover:scale-110 transition-transform"
              >
                <FaInstagram />
              </a>
            )}
            {social.facebook && social.facebook !== "#" && (
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-black rounded-full p-2 hover:scale-110 transition-transform"
              >
                <FaFacebookF />
              </a>
            )}
            {social.youtube && social.youtube !== "#" && (
              <a
                href={social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-black rounded-full p-2 hover:scale-110 transition-transform"
              >
                <FaYoutube />
              </a>
            )}
            {social.whatsapp && social.whatsapp !== "#" && (
              <a
                href={social.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white text-black rounded-full p-2 hover:scale-110 transition-transform"
              >
                <FaWhatsapp />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-700 mt-8 pt-4 text-center text-xs sm:text-sm">
        Copyright © {new Date().getFullYear()} Kamakhya Silks. 
        All rights reserved. by{" "}
        <a href="https://rfchh.com" className="hover:underline">rfchh.com</a>
      </div>
    </footer>
  );
};

export default Footer;
