import React from 'react';
import { Link } from 'react-router-dom';
import { FaStethoscope, FaPhone, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';

const Footer = () => {
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section brand-section">
              <div className="footer-brand">
                <FaStethoscope className="brand-icon" />
                <h3>Zen Health</h3>
              </div>
              <p className="footer-description">
                Your trusted healthcare platform providing online consultations, 
                medicine delivery, and diagnostic services at your fingertips.
              </p>
              <div className="social-links">
                <a href="#" className="social-link" aria-label="Facebook">
                  <FaFacebook />
                </a>
                <a href="#" className="social-link" aria-label="Twitter">
                  <FaTwitter />
                </a>
                <a href="#" className="social-link" aria-label="Instagram">
                  <FaInstagram />
                </a>
                <a href="#" className="social-link" aria-label="LinkedIn">
                  <FaLinkedin />
                </a>
              </div>
            </div>

            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul className="footer-links">
                <li><Link to="/doctors">Find Doctors</Link></li>
                <li><Link to="/medicines">Order Medicines</Link></li>
                <li><Link to="/diagnostics">Book Diagnostics</Link></li>
                <li><Link to="/packages">Healthcare Packages</Link></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Services</h4>
              <ul className="footer-links">
                <li><Link to="/">Video Consultation</Link></li>
                <li><Link to="/">Home Medicine Delivery</Link></li>
                <li><Link to="/">Home Sample Collection</Link></li>
                <li><Link to="/">Health Checkups</Link></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Contact Info</h4>
              <div className="contact-info">
                <div className="contact-item">
                  <FaPhone className="contact-icon" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="contact-item">
                  <FaEnvelope className="contact-icon" />
                  <span>info@ZenHealth.com</span>
                </div>
                <div className="contact-item">
                  <FaMapMarkerAlt className="contact-icon" />
                  <span>123 Healthcare St, Medical City, MC 12345</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-bottom-content">
              <p>&copy; 2024 DocTime. All rights reserved.</p>
              <div className="footer-bottom-links">
                <Link to="/privacy">Privacy Policy</Link>
                <Link to="/terms">Terms of Service</Link>
                <Link to="/cookies">Cookie Policy</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        :root {
          --primary-color: #4A90E2;
          --primary-dark: #357ABD;
          --accent-color: #FFC107;
          --white: #FFFFFF;
        }

        * {
          box-sizing: border-box;
        }

        .footer {
          background: linear-gradient(135deg, var(--primary-dark), var(--primary-color));
          color: var(--white);
          margin-top: 4rem;
          width: 100%;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }

        .footer-content {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 3rem;
          padding: 3rem 0;
        }

        .footer-section {
          display: flex;
          flex-direction: column;
        }

        .brand-section {
          max-width: 100%;
        }

        .footer-brand {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .footer-brand h3 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-left: 0.5rem;
          margin-bottom: 0;
        }

        .brand-icon {
          font-size: 2rem;
          color: var(--accent-color);
        }

        .footer-description {
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.6;
          margin-bottom: 1.5rem;
          font-size: 0.95rem;
        }

        .social-links {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .social-link {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          color: var(--white);
          text-decoration: none;
          transition: all 0.3s ease;
          font-size: 1.1rem;
        }

        .social-link:hover {
          background: var(--accent-color);
          transform: translateY(-2px);
        }

        .footer-section h4 {
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
          color: var(--accent-color);
        }

        .footer-links {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .footer-links li {
          margin-bottom: 0.75rem;
        }

        .footer-links a {
          color: rgba(255, 255, 255, 0.8);
          text-decoration: none;
          transition: color 0.3s ease;
          font-size: 0.95rem;
          display: inline-block;
        }

        .footer-links a:hover {
          color: var(--accent-color);
          padding-left: 5px;
        }

        .contact-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .contact-item {
          display: flex;
          align-items: flex-start;
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.95rem;
        }

        .contact-icon {
          margin-right: 0.75rem;
          color: var(--accent-color);
          width: 16px;
          flex-shrink: 0;
          margin-top: 3px;
        }

        .contact-item span {
          word-break: break-word;
        }

        .footer-bottom {
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding: 1.5rem 0;
        }

        .footer-bottom-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: rgba(255, 255, 255, 0.6);
          flex-wrap: wrap;
          gap: 1rem;
        }

        .footer-bottom-content p {
          margin: 0;
          font-size: 0.9rem;
        }

        .footer-bottom-links {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .footer-bottom-links a {
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          transition: color 0.3s ease;
          font-size: 0.9rem;
        }

        .footer-bottom-links a:hover {
          color: var(--accent-color);
        }

        /* Tablet Responsive (768px - 1024px) */
        @media (max-width: 1024px) {
          .footer-content {
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
          }

          .brand-section {
            grid-column: 1 / -1;
          }
        }

        /* Mobile Responsive (481px - 768px) */
        @media (max-width: 768px) {
          .footer {
            margin-top: 3rem;
          }

          .footer-content {
            grid-template-columns: 1fr;
            gap: 2rem;
            text-align: center;
            padding: 2rem 0;
          }

          .footer-brand {
            justify-content: center;
          }

          .social-links {
            justify-content: center;
          }

          .contact-item {
            justify-content: center;
            text-align: center;
          }

          .footer-links {
            text-align: center;
          }

          .footer-bottom-content {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }

          .footer-bottom-links {
            justify-content: center;
            gap: 1.5rem;
          }
        }

        /* Small Mobile Responsive (< 481px) */
        @media (max-width: 480px) {
          .container {
            padding: 0 1rem;
          }

          .footer {
            margin-top: 2rem;
          }

          .footer-content {
            padding: 2rem 0;
            gap: 2rem;
          }

          .footer-brand h3 {
            font-size: 1.3rem;
          }

          .brand-icon {
            font-size: 1.75rem;
          }

          .footer-description {
            font-size: 0.9rem;
          }

          .footer-section h4 {
            font-size: 1.1rem;
            margin-bottom: 1rem;
          }

          .footer-links a,
          .contact-item,
          .footer-bottom-content p,
          .footer-bottom-links a {
            font-size: 0.85rem;
          }

          .social-link {
            width: 36px;
            height: 36px;
            font-size: 1rem;
          }

          .footer-bottom-links {
            flex-direction: column;
            gap: 0.75rem;
            align-items: center;
          }

          .contact-item {
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
          }

          .contact-icon {
            margin-right: 0;
            margin-top: 0;
          }
        }

        /* Extra Small Mobile (< 360px) */
        @media (max-width: 360px) {
          .footer-brand {
            flex-direction: column;
            gap: 0.5rem;
          }

          .footer-brand h3 {
            margin-left: 0;
            font-size: 1.2rem;
          }

          .footer-description {
            font-size: 0.85rem;
          }

          .social-links {
            gap: 0.75rem;
          }

          .social-link {
            width: 32px;
            height: 32px;
            font-size: 0.9rem;
          }
        }
      `}</style>
    </>
  );
};

export default Footer;
