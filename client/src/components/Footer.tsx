import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-col">
          <h4>National Examination Portal</h4>
          <p>
            The official gateway for candidate registration, hall ticket generation and
            examination information services.
          </p>
        </div>
        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/registration">Generate Hall Ticket</Link></li>
            <li><Link to="/instructions">Examination Instructions</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/admin/login">Admin Login</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Support</h4>
          <ul>
            <li>support@examportal.gov.in</li>
            <li>1800-123-4567 (Toll Free)</li>
            <li>Mon - Sat, 9:00 AM - 6:00 PM</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          &copy; {new Date().getFullYear()} National Examination Portal. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
