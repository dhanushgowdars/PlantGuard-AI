import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
// 1. Import IoLeafSharp
import { IoLeafSharp, IoMenu, IoClose } from 'react-icons/io5';
import './Navbar.css';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <NavLink to="/" className="navbar-logo">
          {/* 2. Use IoLeafSharp */}
          <IoLeafSharp className="navbar-logo-icon" /> PlantGuard AI 
        </NavLink>

        <button
          type="button"
          className="menu-icon"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <IoClose /> : <IoMenu />}
        </button>

        {/* Navigation Links */}
        <ul className={menuOpen ? 'nav-menu active' : 'nav-menu'}>
          <li className="nav-item">
            <NavLink to="/" className="nav-links" onClick={closeMenu}>Home</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/detect" className="nav-links" onClick={closeMenu}>Detection Tool</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/encyclopedia" className="nav-links" onClick={closeMenu}>Disease Encyclopedia</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/about" className="nav-links" onClick={closeMenu}>About</NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/contact" className="nav-links" onClick={closeMenu}>Contact</NavLink>
          </li>
        </ul>

        {/* Start Detection Button */}
        <div className="nav-button">
          <Link to="/detect" className="nav-button-link">
            Start Detection
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;