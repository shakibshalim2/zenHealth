import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { FaGift, FaCheck, FaStar, FaUsers, FaShieldAlt } from 'react-icons/fa';

const Packages = () => {
  const { isAuthenticated } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await axios.get('/api/packages');
        setPackages(response.data);
      } catch (error) {
        console.error('Error fetching packages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  if (loading) {
    return (
      <div className="packages-loading">
        <div className="spinner"></div>
        <p>Loading healthcare packages...</p>
      </div>
    );
  }

  return (
    <div className="packages-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Healthcare Packages</h1>
          <p className="page-subtitle">
            Choose the perfect healthcare package for you and your family
          </p>
        </div>

        {/* Benefits Section */}
        <div className="benefits-section">
          <h2 className="section-title">Why Choose Our Healthcare Packages?</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <FaUsers className="benefit-icon" />
              <h3>Family Coverage</h3>
              <p>Comprehensive healthcare coverage for your entire family</p>
            </div>
            <div className="benefit-item">
              <FaShieldAlt className="benefit-icon" />
              <h3>Secure Future</h3>
              <p>Protect your family's health with our reliable packages</p>
            </div>
            <div className="benefit-item">
              <FaStar className="benefit-icon" />
              <h3>Premium Services</h3>
              <p>Access to premium healthcare services and benefits</p>
            </div>
          </div>
        </div>

        {/* Packages Grid */}
        <div className="packages-grid">
          {packages.map((pkg) => (
            <div key={pkg._id} className={`package-card ${pkg.isPopular ? 'popular' : ''}`}>
              {pkg.isPopular && (
                <div className="popular-badge">
                  <FaStar className="star-icon" />
                  Most Popular
                </div>
              )}
              
              <div className="package-header">
                <FaGift className="package-icon" />
                <h3 className="package-name">{pkg.name}</h3>
                <p className="package-description">{pkg.description}</p>
              </div>

              <div className="package-pricing">
                <div className="price">
                  <span className="currency">$</span>
                  <span className="amount">{pkg.price}</span>
                  <span className="period">/year</span>
                </div>
                <div className="duration">
                  {pkg.duration} months validity
                </div>
              </div>

              <div className="package-features">
                <h4>What's Included:</h4>
                <ul className="features-list">
                  {pkg.features.map((feature, index) => (
                    <li key={index} className={`feature-item ${feature.included ? 'included' : 'not-included'}`}>
                      <FaCheck className="check-icon" />
                      <span className="feature-name">{feature.name}</span>
                      {feature.description && (
                        <span className="feature-description">{feature.description}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="package-benefits">
                <div className="benefit-item">
                  <span className="benefit-label">Consultations:</span>
                  <span className="benefit-value">
                    {pkg.consultations === 0 ? 'Unlimited' : pkg.consultations}
                  </span>
                </div>
                <div className="benefit-item">
                  <span className="benefit-label">Diagnostic Tests:</span>
                  <span className="benefit-value">
                    {pkg.diagnostics === 0 ? 'Unlimited' : pkg.diagnostics}
                  </span>
                </div>
                <div className="benefit-item">
                  <span className="benefit-label">Medicine Discount:</span>
                  <span className="benefit-value">{pkg.medicines.discount}%</span>
                </div>
              </div>

              <div className="package-actions">
                {isAuthenticated ? (
                  <button className="btn btn-primary btn-large">
                    Subscribe Now
                  </button>
                ) : (
                  <Link to="/register" className="btn btn-primary btn-large">
                    Sign Up to Subscribe
                  </Link>
                )}
                <Link to={`/packages/${pkg._id}`} className="btn btn-outline">
                  Learn More
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="faq-section">
          <h2 className="section-title">Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h3>How do I activate my package?</h3>
              <p>Once you subscribe, your package will be activated immediately and you can start using the benefits right away.</p>
            </div>
            <div className="faq-item">
              <h3>Can I upgrade my package?</h3>
              <p>Yes, you can upgrade your package at any time. The remaining balance will be adjusted accordingly.</p>
            </div>
            <div className="faq-item">
              <h3>What happens when my package expires?</h3>
              <p>You'll receive notifications before expiry and can renew your package to continue enjoying the benefits.</p>
            </div>
            <div className="faq-item">
              <h3>Are there any hidden charges?</h3>
              <p>No, all charges are transparent and clearly mentioned. There are no hidden fees or surprise charges.</p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .packages-page {
          padding: 2rem 0;
          min-height: 80vh;
        }

        .packages-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
        }

        .page-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .page-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 0.5rem;
        }

        .page-subtitle {
          font-size: 1.2rem;
          color: var(--gray);
          max-width: 600px;
          margin: 0 auto;
        }

        .benefits-section {
          background: var(--white);
          border-radius: 20px;
          padding: 3rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          margin-bottom: 4rem;
        }

        .section-title {
          font-size: 2rem;
          font-weight: 600;
          color: var(--primary-color);
          text-align: center;
          margin-bottom: 2rem;
        }

        .benefits-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
        }

        .benefit-item {
          text-align: center;
          padding: 1.5rem;
        }

        .benefit-icon {
          font-size: 3rem;
          color: var(--primary-color);
          margin-bottom: 1rem;
        }

        .benefit-item h3 {
          font-size: 1.3rem;
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 0.5rem;
        }

        .benefit-item p {
          color: var(--gray);
          line-height: 1.6;
        }

        .packages-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
          margin-bottom: 4rem;
        }

        .package-card {
          background: var(--white);
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          position: relative;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          border: 2px solid transparent;
        }

        .package-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .package-card.popular {
          border-color: var(--primary-color);
          transform: scale(1.05);
        }

        .package-card.popular:hover {
          transform: scale(1.05) translateY(-8px);
        }

        .popular-badge {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--primary-color);
          color: var(--white);
          padding: 0.5rem 1.5rem;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .star-icon {
          font-size: 0.8rem;
        }

        .package-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .package-icon {
          font-size: 3rem;
          color: var(--primary-color);
          margin-bottom: 1rem;
        }

        .package-name {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--dark-gray);
          margin-bottom: 0.5rem;
        }

        .package-description {
          color: var(--gray);
          line-height: 1.6;
        }

        .package-pricing {
          text-align: center;
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: var(--light-gray);
          border-radius: 12px;
        }

        .price {
          display: flex;
          align-items: baseline;
          justify-content: center;
          margin-bottom: 0.5rem;
        }

        .currency {
          font-size: 1.5rem;
          color: var(--primary-color);
          font-weight: 600;
        }

        .amount {
          font-size: 3rem;
          font-weight: 700;
          color: var(--primary-color);
        }

        .period {
          font-size: 1rem;
          color: var(--gray);
        }

        .duration {
          color: var(--gray);
          font-size: 0.9rem;
        }

        .package-features {
          margin-bottom: 2rem;
        }

        .package-features h4 {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 1rem;
        }

        .features-list {
          list-style: none;
          padding: 0;
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
          padding: 0.5rem;
          border-radius: 6px;
        }

        .feature-item.included {
          background: rgba(40, 167, 69, 0.1);
        }

        .feature-item.not-included {
          background: rgba(220, 53, 69, 0.1);
          opacity: 0.6;
        }

        .check-icon {
          color: var(--success);
          font-size: 0.9rem;
          margin-top: 0.2rem;
        }

        .feature-name {
          font-weight: 500;
          color: var(--dark-gray);
        }

        .feature-description {
          color: var(--gray);
          font-size: 0.9rem;
          margin-left: 0.5rem;
        }

        .package-benefits {
          background: var(--secondary-light);
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 2rem;
        }

        .package-benefits .benefit-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
          text-align: left;
        }

        .package-benefits .benefit-item:last-child {
          margin-bottom: 0;
        }

        .benefit-label {
          color: var(--gray);
          font-weight: 500;
        }

        .benefit-value {
          font-weight: 600;
          color: var(--primary-color);
        }

        .package-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .faq-section {
          background: var(--white);
          border-radius: 20px;
          padding: 3rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .faq-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .faq-item h3 {
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--primary-color);
          margin-bottom: 0.75rem;
        }

        .faq-item p {
          color: var(--gray);
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .packages-grid {
            grid-template-columns: 1fr;
          }

          .package-card.popular {
            transform: none;
          }

          .package-card.popular:hover {
            transform: translateY(-8px);
          }

          .benefits-grid {
            grid-template-columns: 1fr;
          }

          .faq-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Packages;
