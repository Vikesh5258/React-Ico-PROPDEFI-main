import React, { useEffect } from "react";
import "./landing.css";
import { useNavigate } from "react-router-dom";

const LandingFooter = () => {
  const year = new Date().getFullYear();
  const navigate = useNavigate();

  return (
    
    <footer className="section-padding footer-padding">
      <div className="container">
        <div className="footer">
          <div className="footer-sec spread-out">

            {/* ✅ Terms & Conditions */}
            <div className="legal-left">
              <p
                onClick={() => navigate("/terms-and-conditions")}
                style={{ cursor: "pointer" }}
              >
                Terms & Conditions
              </p>
            </div>

            <div className="footer-con-center">
              <h6>Follow Us</h6>
              <p>
                <a
                  href="mailto:Propdefi@gmail.com"
                  className="footer-email"
                >
                  Propdefi@gmail.com
                </a>
              </p>
            </div>

            {/* ✅ Privacy Policy */}
            <div className="legal-right">
              <p
                onClick={() => navigate("/privacy-policy")}
                style={{ cursor: "pointer" }}
              >
                Privacy Policy
              </p>
            </div>

          </div>
        </div>

        <div className="footer-last">
          <div className="footer-para">
            <p>© {year} PropDeFi. All rights reserved.</p>
            <h6>PropDeFi</h6>
          </div>
        </div>
      </div>
    </footer>
   
  );
};

export default LandingFooter;
