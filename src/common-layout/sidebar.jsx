import {
  Coins,
  DollarSign,
  LayoutDashboard,
  TrendingUp,
  Users,
  WalletMinimal,
} from "lucide-react";
import { useAppContext } from "../Context/AppContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useSettings } from "../Context/SettingContext";
import { getTokenSymbol } from "../Utils/tokenUtils";

const Sidebar = ({
  isCollapsed = false,
  isMobileOpen = false,
  onMobileMenuToggle = () => { },
}) => {
  const { sha_balance, siteSettings } = useAppContext();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { settings, loading } = useSettings();

  const navItems = [
    { key: "dashboard", icon: <LayoutDashboard className="size-[22px]" />, label: "Dashboard", path: "/dashboard" },
    { key: "ico", icon: <Coins className="size-[22px]" />, label: "ICO", path: "/ico" },
    // { key: "staking", icon: <TrendingUp className="size-[22px]" />, label: "Staking", path: "/staking" },
    { key: "transaction", icon: <WalletMinimal className="size-[22px]" />, label: "Transaction", path: "/transaction" },
    // { key: "referral", icon: <Users className="size-[22px]" />, label: "Referral", path: "/referral" },
  ];

  return (
    <aside className="hidden lg:flex fixed top-0 left-0 h-screen w-[16.25rem] bg-[#040203] shadow-lg flex-col justify-between p-4 z-50 border-r border-[#041011]">
      {/* Logo Section */}
      <div className="flex items-center justify-center mb-6">
        {siteSettings?.site_logo && (
          <img
            src={siteSettings.site_logo}
            alt="Site Logo"
            className="w-20 h-20 rounded-full object-cover border-2 border-[#041011]"
          />
        )}
      </div>

      {/* Navigation Container */}
      <div className="flex-1">
        {/* Navigation */}
        <nav className="mt-6">
          <ul className="space-y-2 mt-3">
            {navItems.map((item) => {
              const isActive = pathname?.toLowerCase() === item?.path;

              return (
                <li
                  key={item.key}
                  onClick={() => navigate(item.path)}
                  className={`h-11 rounded-2xl flex items-center gap-2.5 justify-between p-2.5 cursor-pointer transition-all
                  ${isActive
                      ? "bg-white/10 border-2 border-white/40 text-white"
                      : "text-white hover:text-white hover:bg-white/5"
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span>{item.icon}</span>
                    <span className="text-base font-medium">{item.label}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Balance Section */}
      <div className="flex flex-col gap-2 items-start">
        <div className="glow-style flex items-center gap-3 bg-[#041011] p-2.5 rounded-lg w-full">
          <span className="p-2 rounded bg-lightblue dark:bg-pt-blue-600">
            <DollarSign color="#1E66D1" />
          </span>
          <span className="flex flex-col items-start justify-baseline">
            <span className="text-xs font-normal text-subText mb-2">
              Balance
            </span>
            <span className="text-base font-medium text-white">
              {sha_balance} {getTokenSymbol(settings)}
            </span>
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
