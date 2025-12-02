import React, { useState } from "react";

import Sidebar from "../component/Sidebar";
import Header from "../component/Header";
import { Outlet } from "react-router-dom";

function RootLayout() {
  // trạng thái: true = chỉ icon, false = icon + chữ
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  return (
    <>
      <div className="header-layout">
        {/* TRUYỀN onToggleSidebar xuống Header */}
        <Header onToggleSidebar={handleToggleSidebar} />
      </div>
      <div className={`main-layout ${sidebarCollapsed ? 'main-layout--collapsed' : ''}`}>
        {/* TRUYỀN trạng thái xuống Sidebar */}
        <Sidebar collapsed={sidebarCollapsed} />
        <main className="content">
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default RootLayout;