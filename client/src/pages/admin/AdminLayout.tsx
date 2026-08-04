import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AdminLayout.css";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard Overview", icon: "📊", end: true },
  { to: "/admin/dashboard/candidates", label: "Candidate Management", icon: "🧑‍🎓" },
  { to: "/admin/dashboard/exams", label: "Examination Management", icon: "📝" },
  { to: "/admin/dashboard/hall-tickets", label: "Hall Ticket Management", icon: "🎫" },
  { to: "/admin/dashboard/messages", label: "Contact Messages", icon: "✉️" },
  { to: "/admin/dashboard/settings", label: "Settings", icon: "⚙️" }
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-sidebar-logo">🎓</span>
          <div>
            <strong>Admin Console</strong>
            <small>Exam Portal</small>
          </div>
        </div>
        <nav className="admin-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button className="admin-logout-btn" onClick={handleLogout}>
          <span aria-hidden="true">🚪</span> Logout
        </button>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h2>Welcome, {admin?.name ?? "Administrator"}</h2>
          </div>
          <NavLink to="/" className="btn btn-secondary admin-view-site-btn">
            View Public Site
          </NavLink>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
