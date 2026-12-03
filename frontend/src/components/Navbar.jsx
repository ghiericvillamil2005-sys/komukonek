
import { Link, NavLink } from "react-router-dom";
import { Handshake, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, loading } = useAuth();

    const links = [
        { name: "Home", path: "/" },
        { name: "Explore Skills", path: "/skills" },
        { name: "Nearby Skills", path: "/nearby" },
        { name: "Find Assistance", path: "/assistance" },
        { name: "My Assistance", path: "/my-assistance" },
        { name: "Training", path: "/training" },
        { name: "My Trainings", path: "/my-trainings" },
        { name: "Community", path: "/community" },
        { name: "My Profile", path: "/profile" },
        { name: "Notifications", path: "/notifications" },
        { name: "About Us", path: "/about" }
    ];

    return (
        <nav className="navbar">
            <div className="navbar-container">

                {/* Logo */}
                <Link
                    to="/"
                    className="navbar-logo"
                    onClick={() => setMenuOpen(false)}
                >
                    <Handshake size={30} />
                    <span>KOMUKONEK</span>
                </Link>

                {/* Navigation Links */}
                <div className={`navbar-links ${menuOpen ? "active" : ""}`}>
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            end={link.path === "/"}
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active"
                                    : "nav-link"
                            }
                            onClick={() => setMenuOpen(false)}
                        >
                            {link.name}
                        </NavLink>
                    ))}
                </div>

                {/* Navbar Actions */}
                <div className="navbar-actions">

                    {!loading && !user && (
                        <>
                            <Link
                                to="/login"
                                className="navbar-login"
                                onClick={() => setMenuOpen(false)}
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="navbar-register"
                                onClick={() => setMenuOpen(false)}
                            >
                                Sign Up
                            </Link>
                        </>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        type="button"
                        className="navbar-menu-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={
                            menuOpen ? "Close menu" : "Open menu"
                        }
                        aria-expanded={menuOpen}
                    >
                        {menuOpen
                            ? <X size={25} />
                            : <Menu size={25} />
                        }
                    </button>

                </div>
            </div>
        </nav>
    );
}
