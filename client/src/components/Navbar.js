import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaUser, FaSignOutAlt, FaBars, FaTimes, FaStethoscope, FaPills, FaFlask, FaGift, FaChevronDown, FaHome, FaUserMd, FaUserShield } from 'react-icons/fa';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dashboardRef = useRef(null);
  const profileRef = useRef(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dashboardRef.current && !dashboardRef.current.contains(event.target)) {
        setIsDashboardOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const toggleDashboard = () => {
    setIsDashboardOpen(!isDashboardOpen);
  };

  const closeMobileMenu = () => {
    setIsMenuOpen(false);
    setIsDashboardOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <Link to="/" className="nav-logo" onClick={closeMobileMenu}>
            <div className="logo-icon">
              <FaStethoscope />
            </div>
            <span className="logo-text">Zen Health</span>
          </Link>

          <ul className={isMenuOpen ? 'nav-menu active' : 'nav-menu'}>
            <li className="nav-item">
              <Link 
                to="/" 
                className={`nav-link ${isActive('/') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <FaHome className="menu-icon" />
                <span>Home</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link 
                to="/doctors" 
                className={`nav-link ${isActive('/doctors') ? 'active' : ''}`}
                onClick={closeMobileMenu}
              >
                <FaUserMd className="menu-icon" />
                <span>Doctors</span>
              </Link>
            </li>

            {/* Dashboard Dropdown */}
            <li className="nav-item dropdown" ref={dashboardRef}>
              <div 
                className={`nav-link dropdown-toggle ${isDashboardOpen ? 'active' : ''}`}
                onClick={toggleDashboard}
              >
                <FaStethoscope className="menu-icon" />
                <span>Dashboard</span>
                <FaChevronDown className={`dropdown-arrow ${isDashboardOpen ? 'open' : ''}`} />
              </div>
              
              <ul className={`dropdown-menu ${isDashboardOpen ? 'show' : ''}`}>
                <li>
                  <Link 
                    to="/medicines" 
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <FaPills className="dropdown-icon" />
                    <span>Medicines</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/diagnostics" 
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <FaFlask className="dropdown-icon" />
                    <span>Diagnostics</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/packages" 
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <FaGift className="dropdown-icon" />
                    <span>Packages</span>
                  </Link>
                </li>
              </ul>
            </li>

            {/* Mobile Auth Links */}
            {!isAuthenticated && (
              <>
                <li className="nav-item mobile-only">
                  <Link to="/login" className="nav-link" onClick={closeMobileMenu}>
                    Login
                  </Link>
                </li>
                <li className="nav-item mobile-only">
                  <Link to="/register" className="nav-link btn-register" onClick={closeMobileMenu}>
                    Register
                  </Link>
                </li>
              </>
            )}

            {isAuthenticated && (
              <>
                <li className="nav-item mobile-only">
                  <Link to="/dashboard" className="nav-link" onClick={closeMobileMenu}>
                    My Dashboard
                  </Link>
                </li>
                <li className="nav-item mobile-only">
                  <Link to="/consultations" className="nav-link" onClick={closeMobileMenu}>
                    My Consultations
                  </Link>
                </li>
                <li className="nav-item mobile-only">
                  <Link to="/orders" className="nav-link" onClick={closeMobileMenu}>
                    My Orders
                  </Link>
                </li>
                <li className="nav-item mobile-only">
                  <Link to="/bookings" className="nav-link" onClick={closeMobileMenu}>
                    My Bookings
                  </Link>
                </li>
                <li className="nav-item mobile-only">
                  <Link to="/profile" className="nav-link" onClick={closeMobileMenu}>
                    Profile
                  </Link>
                </li>
                {(user?.role === 'admin' || user?.role === 'subadmin') && (
                  <li className="nav-item mobile-only">
                    <Link to="/admin" className="nav-link" onClick={closeMobileMenu}>
                      <FaUserShield /> Admin Panel
                    </Link>
                  </li>
                )}
                <li className="nav-item mobile-only">
                  <button className="nav-link logout-btn" onClick={() => { handleLogout(); closeMobileMenu(); }}>
                    <FaSignOutAlt /> Logout
                  </button>
                </li>
              </>
            )}
          </ul>

          <div className="nav-auth">
            {isAuthenticated ? (
              <div className="user-menu" ref={profileRef}>
                <button className="user-button" onClick={toggleProfile}>
                  <div className="user-avatar">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{user?.name || 'User'}</span>
                    <span className="user-role">{user?.role || 'Patient'}</span>
                  </div>
                  <FaChevronDown className={`user-arrow ${isProfileOpen ? 'open' : ''}`} />
                </button>
                
                {isProfileOpen && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <div className="user-avatar-large">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div className="user-details">
                        <span className="user-name-large">{user?.name || 'User'}</span>
                        <span className="user-email">{user?.email || user?.phone}</span>
                      </div>
                    </div>
                    
                    <div className="dropdown-divider"></div>
                    
                    <Link 
                      to="/dashboard" 
                      className="dropdown-item"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <FaStethoscope className="dropdown-icon" />
                      <span>Dashboard</span>
                    </Link>
                    <Link 
                      to="/consultations" 
                      className="dropdown-item"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <FaUserMd className="dropdown-icon" />
                      <span>My Consultations</span>
                    </Link>
                    <Link 
                      to="/orders" 
                      className="dropdown-item"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <FaPills className="dropdown-icon" />
                      <span>My Orders</span>
                    </Link>
                    <Link 
                      to="/bookings" 
                      className="dropdown-item"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <FaFlask className="dropdown-icon" />
                      <span>My Bookings</span>
                    </Link>
                    <Link 
                      to="/profile" 
                      className="dropdown-item"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <FaUser className="dropdown-icon" />
                      <span>Profile Settings</span>
                    </Link>

                    {/* Admin Panel Link - Only visible for admin/subadmin */}
                    {(user?.role === 'admin' || user?.role === 'subadmin') && (
                      <Link 
                        to="/admin" 
                        className="dropdown-item"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        <FaUserShield className="dropdown-icon" />
                        <span>Admin Panel</span>
                      </Link>
                    )}
                    
                    <div className="dropdown-divider"></div>
                    
                    <button 
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <FaSignOutAlt className="dropdown-icon" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="nav-toggle" onClick={toggleMenu}>
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </div>
        </div>
      </nav>

      <style jsx>{`
        :root {
          --primary-color: #4A90E2;
          --primary-dark: #357ABD;
          --primary-light: #E3F2FD;
          --white: #FFFFFF;
          --dark-gray: #2C3E50;
          --gray: #7F8C8D;
          --light-gray: #ECF0F1;
        }

        .navbar {
          background: var(--white);
          box-shadow: 0 2px 15px rgba(0, 0, 0, 0.08);
          position: sticky;
          top: 0;
          z-index: 999;
          transition: all 0.3s ease;
        }

        .navbar.scrolled {
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(10px);
        }

        .nav-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1280px;
          margin: 0 auto;
          padding: 1rem 2rem;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          transition: transform 0.3s ease;
        }

        .nav-logo:hover {
          transform: scale(1.05);
        }

        .logo-icon {
          width: 45px;
          height: 45px;
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.5rem;
          box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
        }

        .logo-text {
          font-size: 1.6rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav-menu {
          display: flex;
          list-style: none;
          gap: 0.5rem;
          margin: 0;
          padding: 0;
          align-items: center;
        }

        .nav-item {
          position: relative;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--dark-gray);
          text-decoration: none;
          font-weight: 600;
          padding: 0.75rem 1.25rem;
          transition: all 0.3s ease;
          cursor: pointer;
          background: none;
          border: none;
          font-size: 1rem;
          border-radius: 10px;
          position: relative;
        }

        .nav-link span {
          white-space: nowrap;
        }

        .nav-link:hover {
          color: var(--primary-color);
          background: var(--primary-light);
        }

        .nav-link.active {
          color: var(--primary-color);
          background: var(--primary-light);
        }

        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 30px;
          height: 3px;
          background: var(--primary-color);
          border-radius: 3px 3px 0 0;
        }

        .menu-icon {
          font-size: 1.1rem;
        }

        /* Dropdown Styles */
        .dropdown {
          position: relative;
        }

        .dropdown-toggle {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .dropdown-arrow {
          font-size: 0.75rem;
          transition: transform 0.3s ease;
          margin-left: 0.25rem;
        }

        .dropdown-arrow.open {
          transform: rotate(180deg);
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 0.5rem);
          left: 0;
          background: var(--white);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          border-radius: 12px;
          min-width: 220px;
          padding: 0.75rem;
          margin: 0;
          list-style: none;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-10px);
          transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          border: 1px solid rgba(0, 0, 0, 0.05);
        }

        .dropdown-menu.show {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1rem;
          color: var(--dark-gray);
          text-decoration: none;
          transition: all 0.3s ease;
          cursor: pointer;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
          font-size: 0.95rem;
          font-weight: 500;
          border-radius: 8px;
        }

        .dropdown-item:hover {
          background: var(--primary-light);
          color: var(--primary-color);
          transform: translateX(4px);
        }

        .dropdown-icon {
          font-size: 1.1rem;
          width: 20px;
        }

        /* User Menu Styles */
        .nav-auth {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-menu {
          position: relative;
        }

        .user-button {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 1rem;
          background: var(--white);
          border: 2px solid var(--primary-light);
          border-radius: 50px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .user-button:hover {
          border-color: var(--primary-color);
          box-shadow: 0 4px 12px rgba(74, 144, 226, 0.2);
          transform: translateY(-2px);
        }

        .user-avatar {
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1.1rem;
          box-shadow: 0 2px 8px rgba(74, 144, 226, 0.3);
        }

        .user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.1rem;
        }

        .user-name {
          color: var(--dark-gray);
          font-size: 0.95rem;
          font-weight: 700;
          line-height: 1.2;
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .user-role {
          color: var(--gray);
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .user-arrow {
          font-size: 0.75rem;
          color: var(--gray);
          transition: transform 0.3s ease;
          margin-left: 0.25rem;
        }

        .user-arrow.open {
          transform: rotate(180deg);
        }

        .user-dropdown {
          position: absolute;
          top: calc(100% + 0.75rem);
          right: 0;
          background: var(--white);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          border-radius: 12px;
          min-width: 280px;
          padding: 0.75rem;
          z-index: 1000;
          border: 1px solid rgba(0, 0, 0, 0.05);
        }

        .dropdown-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: var(--primary-light);
          border-radius: 8px;
          margin-bottom: 0.5rem;
        }

        .user-avatar-large {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1.5rem;
          box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
          flex-shrink: 0;
        }

        .user-details {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          overflow: hidden;
        }

        .user-name-large {
          font-weight: 700;
          font-size: 1rem;
          color: var(--dark-gray);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .user-email {
          font-size: 0.85rem;
          color: var(--gray);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dropdown-divider {
          height: 1px;
          background: var(--light-gray);
          margin: 0.5rem 0;
        }

        .logout-item {
          color: #dc2626;
          margin-top: 0.5rem;
        }

        .logout-item:hover {
          background: #fee2e2;
          color: #dc2626;
        }

        .auth-buttons {
          display: flex;
          gap: 0.75rem;
        }

        .btn {
          padding: 0.75rem 1.75rem;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 600;
          font-size: 0.95rem;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .btn-outline {
          color: var(--primary-color);
          border: 2px solid var(--primary-color);
          background: transparent;
        }

        .btn-outline:hover {
          background: var(--primary-color);
          color: var(--white);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          color: var(--white);
          border: 2px solid transparent;
          box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(74, 144, 226, 0.4);
        }

        /* Mobile Toggle */
        .nav-toggle {
          display: none;
          font-size: 1.5rem;
          color: var(--primary-color);
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .nav-toggle:hover {
          background: var(--primary-light);
        }

        .mobile-only {
          display: none;
        }

        .logout-btn {
          color: #dc2626;
          justify-content: flex-start;
        }

        /* Responsive */
        @media screen and (max-width: 1024px) {
          .user-name {
            max-width: 100px;
          }
        }

        @media screen and (max-width: 768px) {
          .nav-container {
            padding: 1rem 1.5rem;
          }

          .nav-menu {
            position: fixed;
            left: -100%;
            top: 70px;
            flex-direction: column;
            background: var(--white);
            width: 100%;
            height: calc(100vh - 70px);
            text-align: left;
            transition: 0.3s;
            box-shadow: 0 10px 27px rgba(0, 0, 0, 0.05);
            padding: 2rem;
            gap: 0;
            overflow-y: auto;
            align-items: flex-start;
          }

          .nav-menu.active {
            left: 0;
          }

          .nav-item {
            margin: 0.5rem 0;
            width: 100%;
          }

          .nav-link {
            padding: 1rem;
            width: 100%;
            display: flex;
            border-radius: 12px;
          }

          .dropdown-menu {
            position: static;
            box-shadow: none;
            padding: 0.5rem 0 0.5rem 2rem;
            margin-top: 0.5rem;
            opacity: 1;
            visibility: visible;
            transform: none;
            display: none;
            border: none;
            background: var(--light-gray);
          }

          .dropdown-menu.show {
            display: block;
          }

          .nav-toggle {
            display: block;
          }

          .nav-auth {
            display: none;
          }

          .mobile-only {
            display: block;
          }

          .btn-register {
            background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
            color: var(--white);
            border-radius: 12px;
          }

          .logo-text {
            font-size: 1.4rem;
          }

          .logo-icon {
            width: 40px;
            height: 40px;
            font-size: 1.3rem;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;
