import { Outlet,NavLink } from "react-router-dom";
import React from "react";

const DashboardLayout:React.FC=()=>{

  const handleLogout = () => {
  localStorage.removeItem("token");
  window.location.href = "/auth/login";
};

    return (
    <div className="container-fluid min-vh-100 d-flex flex-column p-0">
      
      {/* HEADER */}
      <header className="navbar navbar-dark bg-dark px-3">
        <span className="navbar-brand mb-0 h1">Dashboard</span>
        <div className="text-white">
          Welcome, User
        </div>
      </header>

      {/* BODY */}
      <div className="flex-grow-1 d-flex">
        
        {/* SIDEBAR */}
        <aside className="bg-light border-end" style={{ width: "240px" }}>
          <ul className="nav flex-column p-3">
            <li className="nav-item">
              <NavLink to="/dashboard" className="nav-link">
                Dashboard
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/books" className="nav-link">
                Books
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/authors" className="nav-link">
                Authors
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/publishers" className="nav-link">
                Publishers
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/members" className="nav-link">
                Members
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/circulation" className="nav-link">
                Circulation
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/reports" className="nav-link">
                Reports
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/dashboard/settings" className="nav-link">
                Settings
              </NavLink>
            </li>
            <li className="nav-item mt-4">
              <button
                onClick={handleLogout}
                className="btn btn-danger w-100"
              >
                Logout
              </button>
            </li>
          </ul>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-grow-1 p-4 bg-body">
          <Outlet />
        </main>

      </div>

      {/* FOOTER */}
      <footer className="bg-dark text-white text-center py-2">
        © 2026 My Company
      </footer>
    </div>
  );   

}

export default DashboardLayout;