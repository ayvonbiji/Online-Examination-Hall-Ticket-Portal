import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./Navbar.css";

const links = [
  { to: "/", label: "Home" },
  { to: "/registration", label: "Registration" },
  { to: "/instructions", label: "Instructions" },
  { to: "/contact", label: "Contact Us" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          <span className="navbar-brand-icon" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="30" height="30">
              <rect width="64" height="64" rx="12" fill="#0b3d91" />
              <path
                d="M32 12l16 7v6c0 12-6.8 21.7-16 25-9.2-3.3-16-13-16-25v-6l16-7z"
                fill="#fff"
              />
              <path
                d="M26 32l4.5 4.5L40 27"
                stroke="#0b3d91"
                strokeWidth="3.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>
            National Examination Portal
            <small>Hall Ticket Services</small>
          </span>
        </NavLink>

        <button
          className="navbar-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar-links ${open ? "is-open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `navbar-link ${isActive ? "active" : ""}`}
              onClick={() => setOpen(false)}
              end={link.to === "/"}
            >
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/admin/login" className="btn btn-secondary navbar-admin-btn" onClick={() => setOpen(false)}>
            Admin Login
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
