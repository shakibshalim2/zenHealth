import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaEye, FaEyeSlash, FaStethoscope, FaMobileAlt } from 'react-icons/fa';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [displayOtp, setDisplayOtp] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const sendOTP = async () => {
    if (!formData.phone || !/^[0-9]{10,15}$/.test(formData.phone)) {
      alert('Please enter a valid 10-15 digit mobile number');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/send-otp', {
        phone: formData.phone
      });

      if (response.data.success) {
        setOtpSent(true);
        setDisplayOtp(response.data.otp);
        alert(`OTP sent successfully! Use: ${response.data.otp}`);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      setLoading(false);
      return;
    }

    if (!otp) {
      alert('Please enter the OTP');
      setLoading(false);
      return;
    }

    try {
      const result = await register({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        otp: otp
      });
      
      if (result.success) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <FaStethoscope className="auth-logo" />
            <h1 className="auth-title">Create Account</h1>
            <p className="auth-subtitle">Join Zen Health and start your healthcare journey</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="name" className="form-label">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone" className="form-label">Mobile Number</label>
              <div className="phone-input-group">
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="10-15 digit mobile number"
                  required
                  disabled={otpSent}
                />
                <button
                  type="button"
                  onClick={sendOTP}
                  disabled={otpSent || loading}
                  className={`otp-button ${otpSent ? 'otp-sent' : ''}`}
                >
                  <FaMobileAlt style={{ marginRight: '8px' }} />
                  {otpSent ? 'OTP Sent ✓' : 'Send OTP'}
                </button>
              </div>
            </div>

            {otpSent && (
              <div className="otp-verification-section">
                <div className="otp-display-box">
                  <p className="otp-label">Your OTP (Development Mode):</p>
                  <div className="otp-code">{displayOtp}</div>
                </div>
                <div className="form-group">
                  <label htmlFor="otp" className="form-label">Enter OTP</label>
                  <input
                    type="text"
                    id="otp"
                    maxLength="6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="form-control"
                    placeholder="Enter 6-digit OTP"
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address (Optional)</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="role" className="form-label">I am a</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="form-control"
                required
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Create a password (min 6 characters)"
                  required
                  minLength="6"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
              <div className="password-input">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" required />
                <span className="checkmark"></span>
                I agree to the{' '}
                <Link to="/terms" className="terms-link">Terms of Service</Link>
                {' '}and{' '}
                <Link to="/privacy" className="terms-link">Privacy Policy</Link>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large auth-button"
              disabled={loading || !otpSent}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            {!otpSent && (
              <p style={{ textAlign: 'center', color: '#666', fontSize: '0.9rem', marginTop: '1rem' }}>
                Click "Send OTP" to verify your mobile number first
              </p>
            )}
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in here
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-info">
          <h2>Join Zen Health Today</h2>
          <div className="info-list">
            <div className="info-item">
              <div className="info-icon">⚡</div>
              <div className="info-content">
                <h3>Instant Access</h3>
                <p>Start using our services immediately after registration</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">🛡️</div>
              <div className="info-content">
                <h3>Secure Platform</h3>
                <p>Your data is protected with enterprise-grade security</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">💡</div>
              <div className="info-content">
                <h3>Smart Features</h3>
                <p>AI-powered recommendations and health insights</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">📱</div>
              <div className="info-content">
                <h3>Mobile Friendly</h3>
                <p>Access your healthcare from any device, anywhere</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem 0;
        }

        .auth-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          max-width: 1200px;
          width: 100%;
          padding: 0 2rem;
        }

        .auth-card {
          background: var(--white);
          border-radius: 20px;
          padding: 3rem;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }

        .auth-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .auth-logo {
          font-size: 3rem;
          color: var(--primary-color);
          margin-bottom: 1rem;
        }

        .auth-title {
          font-size: 2rem;
          font-weight: 700;
          color: var(--dark-gray);
          margin-bottom: 0.5rem;
        }

        .auth-subtitle {
          color: var(--gray);
          font-size: 1.1rem;
        }

        .auth-form {
          margin-bottom: 2rem;
        }

        .phone-input-group {
          display: flex;
          gap: 0.5rem;
        }

        .phone-input-group .form-control {
          flex: 1;
        }

        .otp-button {
          padding: 0.75rem 1.5rem;
          background: var(--primary-color);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          white-space: nowrap;
        }

        .otp-button:hover:not(:disabled) {
          background: var(--primary-dark);
          transform: translateY(-2px);
        }

        .otp-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .otp-button.otp-sent {
          background: #10b981;
        }

        .otp-verification-section {
          background: #f0f9ff;
          padding: 1.5rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          border: 2px solid #3b82f6;
        }

        .otp-display-box {
          text-align: center;
          margin-bottom: 1rem;
        }

        .otp-label {
          color: #666;
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
        }

        .otp-code {
          background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
          color: white;
          padding: 1rem;
          border-radius: 8px;
          font-size: 1.8rem;
          font-weight: bold;
          letter-spacing: 0.5rem;
          margin: 0.5rem 0;
        }

        .password-input {
          position: relative;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--gray);
          cursor: pointer;
          padding: 0.5rem;
        }

        .form-options {
          margin-bottom: 2rem;
        }

        .checkbox-label {
          display: flex;
          align-items: flex-start;
          cursor: pointer;
          font-size: 0.9rem;
          color: var(--dark-gray);
          line-height: 1.5;
        }

        .checkbox-label input {
          margin-right: 0.5rem;
          margin-top: 0.2rem;
        }

        .terms-link {
          color: var(--primary-color);
          text-decoration: none;
          transition: color 0.3s ease;
        }

        .terms-link:hover {
          color: var(--primary-dark);
        }

        .auth-button {
          width: 100%;
          margin-bottom: 1rem;
        }

        .auth-footer {
          text-align: center;
          color: var(--gray);
        }

        .auth-link {
          color: var(--primary-color);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .auth-link:hover {
          color: var(--primary-dark);
        }

        .auth-info {
          color: var(--white);
          padding: 2rem;
        }

        .auth-info h2 {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 2rem;
          text-align: center;
        }

        .info-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: rgba(255, 255, 255, 0.1);
          padding: 1.5rem;
          border-radius: 12px;
          backdrop-filter: blur(10px);
        }

        .info-icon {
          font-size: 2rem;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
        }

        .info-content h3 {
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .info-content p {
          opacity: 0.9;
          line-height: 1.5;
        }

        @media (max-width: 768px) {
          .auth-container {
            grid-template-columns: 1fr;
            gap: 2rem;
            padding: 0 1rem;
          }

          .auth-card {
            padding: 2rem;
          }

          .auth-info {
            display: none;
          }

          .phone-input-group {
            flex-direction: column;
          }

          .otp-button {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default Register;
