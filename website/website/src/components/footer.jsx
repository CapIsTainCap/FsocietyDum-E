import "./Footer.css";
import { Link, useLocation } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p className="footer-logo">Fsociety</p>
        <div className="footer-links">
          <a href="/#features">Features</a>
          <a href="/#about">About</a>
          <a href="/#contact">Contact</a>
        </div>
      </div>
    </footer>
  );
}
