import "./navbar.css";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        {/* Left - Team name */}
        <div className="navbar-left">
          <Link to="/" className="team-name">
            Fsociety
          </Link>
        </div>

        {/* Right - Links & Button */}
        <div className="navbar-right">
          <a href="/#features">Features</a>
          <a href="/#about">About</a>
          <a href="/#contact">Contact Us</a>

          {location.pathname == "/dashboard" ? (
             <Link to="/" className="try-btn">Home</Link>
          ): (

          <Link to="./dashboard" className="try-btn">
            Try Our Model
          </Link>
          )}
          
        </div>
      </div>
    </nav>
  
  );
}
