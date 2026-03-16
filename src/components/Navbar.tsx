import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <div className="navbar">
      <div className="navbarInner">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `navLink ${isActive ? "navLinkActive" : ""}`
          }
        >
          Home
        </NavLink>

        <NavLink
          to="/track"
          className={({ isActive }) =>
            `navLink ${isActive ? "navLinkActive" : ""}`
          }
        >
          Track Jobs
        </NavLink>

        <NavLink
          to="/saved"
          className={({ isActive }) =>
            `navLink ${isActive ? "navLinkActive" : ""}`
          }
        >
          Saved
        </NavLink>
      </div>
    </div>
  );
}