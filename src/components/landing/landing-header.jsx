
import ThemeToggle from '../theme-toggle';
import './landing.css';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../ThemeContext';
import React, { useEffect, useState } from 'react';


const LandingHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50); // change after 50px scroll
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { darkMode } = useTheme();

  const navigate = useNavigate()
  const location = useLocation();

  const handleNavClick = (e, targetId) => {
    e.preventDefault();
    const isLandingPage = location.pathname === '/';

    if (!isLandingPage) {
      navigate('/', { state: { scrollTo: targetId } });
    } else {
      // On landing page, scroll smoothly without updating URL hash
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }

    // Close mobile menu if open
    const check = document.getElementById('check');
    if (check) check.checked = false;
  };

  return (
    <>
      <header>
        {/* 
             Replaced .navbar wrapper with direct .head styling to ensure fixed positioning works 100% 
             mimicking the behavior of Reference Project (16 Psyche) 
          */}
        <div className="head" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          width: '100%',
          transition: 'all 0.4s ease',
          backdropFilter: isScrolled ? 'blur(20px)' : 'none',
          backgroundColor: isScrolled ? 'rgba()' : 'transparent'
        }}
        >
          <div className="nav-item" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <img src="/assets/images/New-Logo 1.png" alt="Logo" />
          </div>

          <div className="nav-list">
            <ul>
              <li><a href="#home" onClick={(e) => handleNavClick(e, 'home')} style={{ color: 'inherit', textDecoration: 'none', fontSize: '20px' }}>Home</a></li>
              <li><a href="#mission" onClick={(e) => handleNavClick(e, 'mission')} style={{ color: 'inherit', textDecoration: 'none', fontSize: '20px' }}>Mission & Vision</a></li>
              <li><a href="#roadmap" onClick={(e) => handleNavClick(e, 'roadmap')} style={{ color: 'inherit', textDecoration: 'none', fontSize: '20px' }}>Roadmap</a></li>
              <li><a href="#tokenomics" onClick={(e) => handleNavClick(e, 'tokenomics')} style={{ color: 'inherit', textDecoration: 'none', fontSize: '20px' }}>Tokenomics</a></li>
            </ul>
          </div>

          <div className="whitepaper-btn">
            {/* Updated to absolute path to ensure it works from any route (e.g. /admin/login) */}
            <button onClick={() => window.open('/pdf/prodefi.pdf', '_blank')}>
              <p>Whitepaper</p>
            </button>
          </div>

          <label htmlFor="check" className="menubar">
            <i className="fa-solid fa-bars"></i>
          </label>
        </div>
      </header>
      <input type="checkbox" id="check" />

      <div className="naviteams">
        <div className="head">
          <div className="nav-item" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <img src="/assets/images/New-Logo 1.png" alt="Logo" />
          </div>

          <label htmlFor="check" className="closebar">
            <i className="fa-solid fa-xmark"></i>
          </label>
        </div>

        <div className="menulist">
          <ul>
            <li><a href="#home" onClick={(e) => handleNavClick(e, 'home')} style={{ color: 'inherit', textDecoration: 'none' }}>Home</a></li>
            <li><a href="#mission" onClick={(e) => handleNavClick(e, 'mission')} style={{ color: 'inherit', textDecoration: 'none' }}>Mission & Vision</a></li>
            <li><a href="#roadmap" onClick={(e) => handleNavClick(e, 'roadmap')} style={{ color: 'inherit', textDecoration: 'none' }}>Roadmap</a></li>
            <li><a href="#tokenomics" onClick={(e) => handleNavClick(e, 'tokenomics')} style={{ color: 'inherit', textDecoration: 'none' }}>Tokenomics</a></li>
          </ul>

          <div className="whitepaper-btn">
            <button onClick={() => window.open('/pdf/Whitpaper-People-Trust.pdf', '_blank')}>
              <p>Whitepaper</p>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default LandingHeader;
