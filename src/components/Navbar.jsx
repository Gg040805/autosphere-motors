import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          AutoSphere <span>Motors</span>
        </Link>

        <nav className="navbar__links">
          <NavLink to="/cars" className="navbar__link">
            Browse Cars
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/cars/new" className="navbar__link">
              Sell a Car
            </NavLink>
          )}
        </nav>

        <div className="navbar__auth">
          {isAuthenticated ? (
            <>
              <NavLink to="/profile" className="navbar__link navbar__user">
                {user?.name?.split(" ")[0] || "Profile"}
              </NavLink>
              <button className="btn btn-outline" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-outline">
                Log in
              </NavLink>
              <NavLink to="/register" className="btn btn-primary">
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
