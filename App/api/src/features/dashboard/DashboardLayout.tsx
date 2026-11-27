import { Outlet, NavLink } from "react-router-dom";
import React from "react";
import { getCurrentRole, hasPagePermission } from "../../services/authService";

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: "■", permission: null },
  { label: "Books", to: "/dashboard/books", icon: "▤", permission: "Books" },
  { label: "Authors", to: "/dashboard/authors", icon: "A", permission: "Authors" },
  { label: "Publishers", to: "/dashboard/publishers", icon: "P", permission: "Publishers" },
  { label: "Members", to: "/dashboard/members", icon: "M", permission: "Members" },
  { label: "Circulation", to: "/dashboard/circulation", icon: "↔", permission: "Circulation" },
  { label: "Reports", to: "/dashboard/reports", icon: "▥", permission: "Reports" },
  { label: "Settings", to: "/dashboard/settings", icon: "⚙", permission: "Settings" },
];

const DashboardLayout: React.FC = () => {
  const role = getCurrentRole();
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/auth/login";
  };

  return (
    <div className="app-shell">
      <header className="app-header d-flex">
        <div className="brand-wrap">
          <span className="brand-mark">V</span>
          <span className="brand-name">Vijnanodhayam Vayansala</span>
        </div>
        <div className="header-content">
          <span className="header-title">Library Management</span>
          <div className="profile-chip">
            <span>{role === "SuperAdmin" ? "Super Admin" : role || "User"}</span>
            <span className="profile-avatar">{role?.[0] ?? "U"}</span>
          </div>
        </div>
      </header>

      <div className="app-body">
        <aside className="app-sidebar">
          <nav className="sidebar-nav">
            {navItems.filter(item => !item.permission || hasPagePermission(item.permission)).map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/dashboard"}
                className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
            <div className="sidebar-logout">
              <button onClick={handleLogout} className="logout-button">Logout</button>
            </div>
          </nav>
        </aside>

        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;