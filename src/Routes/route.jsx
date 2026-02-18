import { Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom";
import LandingPage from "../components/landing/landing";
import Login from "../components/AdminPanel/Login";
import DashboardLayout from "../components/AdminPanel/AdminHome";
import MainLayout from "../common-layout/main-layout";
import Dashdoard from "../pages/dashdoard";
import Icopage from "../pages/ico";
import Stakingpage from "../pages/staking";
import Transactionpage from "../pages/transaction";
import Referralpage from "../pages/referral";
import TermAndCondition from "../pages/terms-and-conditions";
import Privacyolicy from "../pages/privacy-policy";
import BasecoinsList from "../components/AdminPanel/BasecoinsList";
import SalesList from "../components/AdminPanel/SalesList";
import StakeHistory from "../components/AdminPanel/StakeHistory";
import TransHistory from "../components/AdminPanel/TransHistory";
import WithdrawFunds from "../components/AdminPanel/Withdraw";
import SettingsPage from "../components/AdminPanel/Settings";
import ClaimsHistory from "../components/AdminPanel/ReferralClaims";
import PaymentSettings from "../components/AdminPanel/PaymentSettings";
import UsersList from "../components/AdminPanel/UsersList";
import TicketsPage from "../components/AdminPanel/Support";
import StakingPlans from "../components/AdminPanel/StakingPlans";

function Routers() {
  function isTokenValid() {
    const token = sessionStorage.getItem("__token");
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      // If token has exp, check it. If not, just accept as valid.
      return payload.exp ? payload.exp > currentTime : true;
    } catch (e) {
      console.error("Invalid token:", e);
      return false;
    }
  }

  function RequireAuth() {
    const location = useLocation();
    if (!isTokenValid()) {
      return <Navigate to="/admin/login" replace state={{ from: location }} />;
    }
    return <Outlet />;
  }

  function GuestOnly() {
    if (isTokenValid()) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Outlet />;
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashdoard />} />
        <Route path="/ico" element={<Icopage />} />
        <Route path="/staking" element={<Stakingpage />} />
        <Route path="/transaction" element={<Transactionpage />} />
        <Route path="/referral" element={<Referralpage />} />
      </Route>

      {/* Admin Login (Guest only) */}
      <Route element={<GuestOnly />}>
        <Route path="/admin/login" element={<Login />} />
      </Route>

      {/* Admin Panel (Requires Auth) */}
      <Route element={<RequireAuth />}>
        <Route path="/admin/dashboard" element={<DashboardLayout />} />
        <Route path="/admin/basecoins" element={<BasecoinsList />} />
        <Route path="/admin/userslist" element={<UsersList />} />
        <Route path="/admin/saleslist" element={<SalesList />} />
        <Route path="/admin/stakehistory" element={<StakeHistory />} />
        <Route path="/admin/staking-plans" element={<StakingPlans />} />
        <Route path="/admin/transhistory" element={<TransHistory />} />
        <Route path="/admin/FundsWithdrawl" element={<WithdrawFunds />} />
        <Route path="/admin/settings" element={<SettingsPage />} />
        <Route path="/admin/ReferralClaimHistory" element={<ClaimsHistory />} />
        <Route path="/admin/PaymentSettings" element={<PaymentSettings />} />
        <Route path="/admin/support" element={<TicketsPage />} />
      </Route>

      {/* Policies */}
      <Route path="/terms-and-conditions" element={<TermAndCondition />} />
      <Route path="/privacy-policy" element={<Privacyolicy />} />
    </Routes>
  );
}

export default Routers;
