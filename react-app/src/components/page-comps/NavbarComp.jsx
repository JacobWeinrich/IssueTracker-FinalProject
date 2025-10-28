/* eslint-disable react/prop-types */
import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import apiClient from "../../config/axios";

// Images
import logo from "../../assets/images/logo.png";
import AvatarComp from "./comp-parts/AvatarComp";

function NavBarComp({ loginStatus, setLoginStatus, showToast, logout, loginUserName }) {
  const navigate = useNavigate();

  // Simple dropdown state management
  const [activeDropdown, setActiveDropdown] = useState(null);

  // Handle dropdown toggle
  const handleDropdownToggle = (dropdownName) => {
    setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown')) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);
  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-bg navbar-dark">
        <div className="container-fluid">
          <NavLink className="navbar-brand me-1 d-flex align-items-center" to="/">
            <img className="navbar-brand-img me-2" src={logo} alt="NavBar-Logo" />
            <span className="fw-semibold fs-4 aFont-kristal-bold tColor-white tShadow-1">
              <i className="fas fa-bug me-2 tColor-accent"></i>
              Issue Tracker
            </span>
          </NavLink>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav tShadow-1">
              <li className="nav-item">
                <NavLink className="nav-link d-flex align-items-center" to="/">
                  <i className="fas fa-home me-2"></i>
                  Home
                </NavLink>
              </li>
              {/* Users DropDown */}
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle d-flex align-items-center btn btn-link"
                  onClick={() => handleDropdownToggle('users')}
                  style={{ border: 'none', background: 'none', color: 'inherit' }}
                >
                  <i className="fas fa-users me-2"></i>
                  Users
                </button>
                <ul className={`dropdown-menu dropdown-menu-dark tShadow-0 ${activeDropdown === 'users' ? 'show' : ''}`}>
                  <li>
                    <NavLink className="dropdown-item navbar-dropdown-item d-flex align-items-center" to="/page/users/list">
                      <i className="fas fa-list me-2"></i>
                      List / Find
                    </NavLink>
                  </li>
                </ul>
              </li>
              {/* End Users Dropdown */}
              {/* Bugs DropDown */}
              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle d-flex align-items-center btn btn-link"
                  onClick={() => handleDropdownToggle('bugs')}
                  style={{ border: 'none', background: 'none', color: 'inherit' }}
                >
                  <i className="fas fa-bug me-2"></i>
                  Bugs
                </button>
                <ul className={`dropdown-menu dropdown-menu-dark tShadow-0 ${activeDropdown === 'bugs' ? 'show' : ''}`}>
                  <li>
                    <NavLink className="dropdown-item navbar-dropdown-item d-flex align-items-center" to="/page/bugs/list">
                      <i className="fas fa-list me-2"></i>
                      List / Find
                    </NavLink>
                  </li>
                  <li>
                    <NavLink className="dropdown-item navbar-dropdown-item d-flex align-items-center" to="/page/bugs/report">
                      <i className="fas fa-plus-circle me-2"></i>
                      Report Bug
                    </NavLink>
                  </li>
                </ul>
              </li>
              {/* Bugs End */}
              <li className="nav-item">
                {loginStatus == true ? (
                  <button className="nav-link tShadow-1 tColor-accent d-flex align-items-center" onClick={() => logout()}>
                    <i className="fas fa-sign-out-alt me-2"></i>
                    Logout
                  </button>
                ) : (
                  <NavLink className="nav-link d-flex align-items-center" to="/page/login">
                    <i className="fas fa-sign-in-alt me-2"></i>
                    <span className="tColor-accent">Login</span>
                  </NavLink>
                )}
              </li>
            </ul>
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              <li className="nav-item d-flex align-items-center">
                {loginStatus == true && (
                  <>
                    <span className="tColor-white tWeight-medium me-3">
                      <i className="fas fa-user-circle me-2"></i>
                      {loginUserName}
                    </span>
                    <button 
                      className="btn btn-outline-light btn-sm rounded-circle p-2" 
                      onClick={() => navigate("/page/users/me")}
                      title="View Profile"
                    >
                      <AvatarComp />
                    </button>
                  </>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
}

export default NavBarComp;
