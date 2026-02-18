import React from "react";
import Sidebar from "./Layouts/Sidebar";
import Header from "./Layouts/Header";
import AdminDashboard from "./AdminDashboard";

const DashboardLayout = () => {
  return (
    <Sidebar>
      <AdminDashboard />
    </Sidebar>
  );
};

export default DashboardLayout;