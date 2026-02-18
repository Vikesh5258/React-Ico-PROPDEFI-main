import { useState } from "react";
import "./AdminSidebar.css";
import {
  Menu,
  X,
  LayoutDashboard,
  Coins,
  Users,
  ShoppingCart,
  Receipt,
  Wallet,
  Settings,
  Share2,
  LogOut,
  Layers,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import Header from "./Header";
import { showSuccessToast } from "../../../Utils/toast";
import { useAppContext } from "../../../Context/AppContext";

export default function Layout({ children }) {
  const [open, setOpen] = useState(true); // desktop expand/collapse
  const [mobileOpen, setMobileOpen] = useState(false); // mobile drawer
  const navigate = useNavigate();
  const { siteSettings } = useAppContext();

  const handleLogout = () => {
    sessionStorage.removeItem("__token");
    showSuccessToast("Logged out successfully.");
    setTimeout(() => {
      navigate("/admin/login");
    }, 500);
  };
  const menuItems = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, link: "/admin/dashboard" },
    { name: "BaseCoins", icon: <Coins size={20} />, link: "/admin/basecoins" },
    { name: "Users", icon: <Users size={20} />, link: "/admin/UsersList" },
    { name: "Sales", icon: <ShoppingCart size={20} />, link: "/admin/SalesList" },
    // { name: "Stake Transactions", icon: <Layers size={20} />, link: "/admin/StakeHistory" },
    // { name: "Manage Staking Plans", icon: <Layers size={20} />, link: "/admin/staking-plans" },
    { name: "Transactions", icon: <Receipt size={20} />, link: "/admin/TransHistory" },
    { name: "Withdraw", icon: <Wallet size={20} />, link: "/admin/FundsWithdrawl" },
    { name: "Settings", icon: <Settings size={20} />, link: "/admin/Settings" },
    // { name: "Referral Claims", icon: <Share2 size={20} />, link: "/admin/ReferralClaimHistory" },
    { name: "Payment Settings", icon: <Share2 size={20} />, link: "/admin/PaymentSettings" },
    // { name: "Support", icon: <UserCheck size={20} />, link: "/admin/Support" },
    { name: "Logout", icon: <LogOut size={20} /> },

    // { name: "Security", icon: <Shield size={20} />, link: "/admin/dashboard" },
  ];

  const SidebarContent = ({ isMobile = false }) => (
    <div
      className={`admin-sidebar ${open ? "w-64" : "w-16"
        } bg-[#040203] text-white flex flex-col h-full border-r border-[#041011]`}
    >
      {/* Logo Section */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        {/* Site Logo */}
        < div className="flex items-center" >
          {siteSettings?.site_logo && (
            <img
              src={siteSettings.site_logo}
              alt="Site Logo"
              className="w-12 h-12 rounded-full object-cover border-2 border-gray-600"
            />
          )}
        </div >

        {/* Toggle Button */}
        {
          !isMobile && (
            <button
              onClick={() => setOpen(!open)}
              className="border-2 rounded-md p-1"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          )
        }
      </div >

      {/* Sidebar menu */}
      < nav className="flex-1 mt-4 overflow-y-auto" >
        <ul className="space-y-2 text-sm">
          {menuItems.map((item, idx) => {
            if (item.name === "Logout") {
              return (
                <li
                  key={idx}
                  onClick={handleLogout}
                  className="relative group flex items-center gap-3 p-4 hover:bg-gray-700 cursor-pointer"
                >
                  <span className="text-red-600">{item.icon}</span>
                  {open && <span className="text-red-600">{item.name}</span>}

                  {!open && !isMobile && (
                    <span
                      className="absolute left-full top-1/2 -translate-y-1/2 ml-2
                    bg-gray-800 text-white text-xs px-2 py-1 rounded
                    opacity-0 group-hover:opacity-100
                    whitespace-nowrap transition z-50"
                    >
                      {item.name}
                    </span>
                  )}
                </li>
              );
            }

            // Default case: normal NavLink
            return (
              <NavLink
                to={item.link}
                key={idx}
                className={({ isActive }) =>
                  `relative group flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all mx-2 ${isActive
                    ? "bg-white/10 border-2 border-white/40 text-white"
                    : "text-white hover:text-white hover:bg-white/5"
                  }`
                }
              >
                <span>{item.icon}</span>
                {open && <span>{item.name}</span>}

                {!open && !isMobile && (
                  <span
                    className="absolute left-full top-1/2 -translate-y-1/2 ml-2
                  bg-gray-800 text-white text-xs px-2 py-1 rounded
                  opacity-0 group-hover:opacity-100
                  whitespace-nowrap transition z-50"
                  >
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}
        </ul>
      </nav >
    </div >
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar (Desktop) */}
      <div className="hidden md:flex">
        <SidebarContent />
      </div>

      {/* Sidebar (Mobile Drawer) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer */}
          <div className="relative w-64 h-screen bg-[#040203] text-white z-50">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              {/* Site Logo for Mobile */}
              <div className="flex items-center">
                {siteSettings?.site_logo && (
                  <img
                    src={siteSettings.site_logo}
                    alt="Site Logo"
                    className="w-12 h-12 rounded-full object-cover border-2 border-gray-600"
                  />
                )}
              </div>

              <button
                onClick={() => setMobileOpen(false)}
                className="border-2 rounded-md p-1"
              >
                <X size={20} />
              </button>
            </div>
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <Header setMobileOpen={setMobileOpen} />
        <main className="flex-1 overflow-y-auto p-6 bg-[#040203] text-white">
          {children}
        </main>
      </div>
    </div>
  );
}
