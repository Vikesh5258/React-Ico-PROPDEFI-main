import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import { useSettings } from "../../../Context/SettingContext";
import { showSuccessToast } from "../../../Utils/toast";

export default function Header({ setMobileOpen }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { settings, setSettings } = useSettings()
  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const navigate = useNavigate()
  const handleLogout = () => {
    sessionStorage.removeItem("__token");
    showSuccessToast("Logged out successfully.");
    setTimeout(() => {
      navigate('/admin/login')
    }, 500);
  };
  // Convert path to a neat breadcrumb-style text
  const formatPath = (path) => {
    if (path === "/") return "Dashboard";
    return path
      .split("/")
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(" / ");
  };

  return (
    <header className="flex justify-between items-center bg-[#040203] border-b border-[#041011] p-4 relative">
      {/* Left side breadcrumb */}
      <div className="flex items-center space-x-2 text-white font-bold">
        <span>{formatPath(location.pathname)}</span>
      </div>

      {/* Right side: Mobile toggle + Admin */}
      <div className="flex items-center space-x-4 relative" ref={dropdownRef}>
        {/* Mobile toggle button */}
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden border rounded-md p-1"
        >
          <Menu size={20} />
        </button>

        {/* Admin Dropdown */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="text-white font-medium flex items-center gap-1 hover:text-white"
          >
            Admin ▾
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-40 bg-[#041011] border border-white/10 shadow-lg rounded-md z-50">
              <ul className="py-1 text-sm text-white">

                <li>
                  <a
                    href="/admin/settings"
                    className="block p-4 hover:bg-white/5"
                  >
                    Settings
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => handleLogout()}
                    className="w-full flex items-center gap-2 text-left block px-4 py-2 hover:bg-white/5 text-red-500"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
