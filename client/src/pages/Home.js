import React from 'react';
import { Link } from 'react-router-dom';
import { FaVideo, FaPills, FaFlask, FaGift, FaStethoscope, FaUserMd, FaShieldAlt, FaClock, FaStar } from 'react-icons/fa';

const Home = () => {
  const features = [
    {
      icon: <FaVideo />,
      title: 'Live Video Consultation',
      description: 'Get instant video consultation with certified doctors from the comfort of your home.',
      link: '/doctors'
    },
    {
      icon: <FaPills />,
      title: 'Order Medicine',
      description: 'Order genuine medicines online with free home delivery within hours.',
      link: '/medicines'
    },
    {
      icon: <FaFlask />,
      title: 'Home Diagnostic',
      description: 'Book diagnostic tests with home sample collection and quick report delivery.',
      link: '/diagnostics'
    },
    {
      icon: <FaGift />,
      title: 'Healthcare Packages',
      description: 'Comprehensive healthcare packages for you and your family with great benefits.',
      link: '/packages'
    }
  ];

  const stats = [
    { number: '1000+', label: 'Doctors' },
    { number: '50K+', label: 'Patients' },
    { number: '10K+', label: 'Consultations' },
    { number: '24/7', label: 'Support' }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Patient',
      content: 'DocTime made it so easy to consult with my doctor during the pandemic. The video quality was excellent and the doctor was very professional.',
      rating: 5
    },
    {
      name: 'Dr. Michael Chen',
      role: 'Cardiologist',
      content: 'The platform is user-friendly and allows me to reach more patients efficiently. The consultation scheduling system works perfectly.',
      rating: 5
    },
    {
      name: 'Emily Davis',
      role: 'Patient',
      content: 'I love the medicine delivery service. It saves me time and the medicines are always genuine and properly packaged.',
      rating: 5
    }
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Healthcare at Your <span className="highlight">Fingertips</span>
              </h1>
              <p className="hero-description">
                Connect with certified doctors, order medicines, and book diagnostic tests 
                from the comfort of your home. Quality healthcare made accessible and convenient.
              </p>
              <div className="hero-buttons">
                <Link to="/doctors" className="btn btn-primary btn-large">
                  <FaStethoscope className="btn-icon" />
                  Book Consultation
                </Link>
                <Link to="/medicines" className="btn btn-outline btn-large">
                  <FaPills className="btn-icon" />
                  Order Medicine
                </Link>
              </div>
            </div>
            <div className="hero-image">
              <div className="hero-card">
                <FaUserMd className="hero-icon" />
                <h3>Dr. Available Now</h3>
                <p>Get instant consultation</p>
                <Link to="/doctors" className="btn btn-secondary">
                  Consult Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Our Services</h2>
            <p className="section-description">
              Comprehensive healthcare solutions designed to meet all your medical needs
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <Link to={feature.link} className="feature-link">
                  Learn More →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">What Our Users Say</h2>
            <p className="section-description">
              Real experiences from our patients and doctors
            </p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="testimonial-card">
                <div className="testimonial-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="star" />
                  ))}
                </div>
                <p className="testimonial-content">"{testimonial.content}"</p>
                <div className="testimonial-author">
                  <h4 className="author-name">{testimonial.name}</h4>
                  <p className="author-role">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p className="cta-description">
              Join thousands of satisfied patients who trust Zen Health for their healthcare needs
            </p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-large">
                Get Started Today
              </Link>
              <Link to="/packages" className="btn btn-outline btn-large">
                View Packages
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .hero {
          background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
          color: var(--white);
          padding: 4rem 0;
          min-height: 80vh;
          display: flex;
          align-items: center;
        }

        .hero-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 700;
          line-height: 1.2;
          margin-bottom: 1.5rem;
        }

        .highlight {
          color: var(--accent-color);
        }

        .hero-description {
          font-size: 1.2rem;
          line-height: 1.6;
          margin-bottom: 2rem;
          opacity: 0.9;
        }

        .hero-buttons {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .btn-icon {
          margin-right: 0.5rem;
        }

        .hero-image {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .hero-card {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          padding: 2rem;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .hero-icon {
          font-size: 4rem;
          color: var(--accent-color);
          margin-bottom: 1rem;
        }

        .hero-card h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .hero-card p {
          margin-bottom: 1.5rem;
          opacity: 0.8;
        }

        .features {
          padding: 5rem 0;
          background: var(--white);
        }

        .section-header {
          text-align: center;
          margin-bottom: 4rem;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 1rem;
        }

        .section-description {
          font-size: 1.1rem;
          color: var(--gray);
          max-width: 600px;
          margin: 0 auto;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .feature-icon {
          font-size: 3rem;
          color: var(--primary-color);
          margin-bottom: 1.5rem;
        }

        .feature-title {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--dark-gray);
        }

        .feature-description {
          color: var(--gray);
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .feature-link {
          color: var(--primary-color);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .feature-link:hover {
          color: var(--primary-dark);
        }

        .stats {
          background: var(--secondary-light);
          padding: 4rem 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 2rem;
          text-align: center;
        }

        .stat-item {
          padding: 1rem;
        }

        .stat-number {
          font-size: 3rem;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 1.1rem;
          color: var(--dark-gray);
          font-weight: 500;
        }

        .testimonials {
          padding: 5rem 0;
          background: var(--white);
        }

        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .testimonial-card {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          border-left: 4px solid var(--primary-color);
        }

        .testimonial-rating {
          display: flex;
          gap: 0.25rem;
          margin-bottom: 1rem;
        }

        .star {
          color: var(--accent-color);
        }

        .testimonial-content {
          font-style: italic;
          line-height: 1.6;
          margin-bottom: 1.5rem;
          color: var(--dark-gray);
        }

        .author-name {
          font-weight: 600;
          color: var(--primary-color);
          margin-bottom: 0.25rem;
        }

        .author-role {
          color: var(--gray);
          font-size: 0.9rem;
        }

        .cta {
          background: linear-gradient(135deg, var(--primary-dark), var(--primary-color));
          color: var(--white);
          padding: 4rem 0;
          text-align: center;
        }

        .cta-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .cta-description {
          font-size: 1.2rem;
          margin-bottom: 2rem;
          opacity: 0.9;
        }

        .cta-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        @media (max-width: 768px) {
          .hero-content {
            grid-template-columns: 1fr;
            text-align: center;
          }

          .hero-title {
            font-size: 2.5rem;
          }

          .hero-buttons {
            justify-content: center;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .testimonials-grid {
            grid-template-columns: 1fr;
          }

          .cta-buttons {
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
