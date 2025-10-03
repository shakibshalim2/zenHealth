import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaEye, FaEyeSlash, FaStethoscope, FaMobileAlt } from 'react-icons/fa';
import axios from 'axios';

const Login = () => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginWithOTP, setLoginWithOTP] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [displayOtp, setDisplayOtp] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const sendOTPForLogin = async () => {
    if (!formData.identifier || !/^[0-9]{10,15}$/.test(formData.identifier)) {
      alert('Please enter a valid 10-15 digit mobile number');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/auth/send-otp', {
        phone: formData.identifier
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

    try {
      if (loginWithOTP) {
        // Login with OTP
        if (!otp) {
          alert('Please enter the OTP');
          setLoading(false);
          return;
        }

        const response = await axios.post('/api/auth/login-with-otp', {
          phone: formData.identifier,
          otp: otp
        });

        if (response.data.success) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          alert('Login successful!');
          navigate('/dashboard');
        }
      } else {
        // Login with password
        const result = await login(formData.identifier, formData.password);
        if (result.success) {
          navigate('/dashboard');
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed');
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
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">Sign in to your Zen Health account</p>
          </div>

          {/* Login Method Toggle */}
          <div className="login-method-toggle">
            <button
              type="button"
              onClick={() => {
                setLoginWithOTP(false);
                setOtpSent(false);
                setOtp('');
                setFormData({ identifier: '', password: '' });
              }}
              className={`toggle-btn ${!loginWithOTP ? 'active' : ''}`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginWithOTP(true);
                setFormData({ identifier: '', password: '' });
              }}
              className={`toggle-btn ${loginWithOTP ? 'active' : ''}`}
            >
              <FaMobileAlt style={{ marginRight: '8px' }} />
              OTP Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="identifier" className="form-label">
                {loginWithOTP ? 'Mobile Number' : 'Mobile Number or Email'}
              </label>
              <input
                type="text"
                id="identifier"
                name="identifier"
                value={formData.identifier}
                onChange={handleChange}
                className="form-control"
                placeholder={loginWithOTP ? 'Enter mobile number' : 'Enter mobile or email'}
                required
                disabled={otpSent && loginWithOTP}
              />
            </div>

            {!loginWithOTP && (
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
                    placeholder="Enter your password"
                    required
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
            )}

            {loginWithOTP && !otpSent && (
              <button
                type="button"
                onClick={sendOTPForLogin}
                disabled={loading}
                className="btn btn-primary btn-large"
                style={{ marginBottom: '1rem' }}
              >
                <FaMobileAlt style={{ marginRight: '8px' }} />
                Send OTP
              </button>
            )}

            {loginWithOTP && otpSent && (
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

            {!loginWithOTP && (
              <div className="form-options">
                <label className="checkbox-label">
                  <input type="checkbox" />
                  <span className="checkmark"></span>
                  Remember me
                </label>
                <Link to="/forgot-password" className="forgot-link">
                  Forgot Password?
                </Link>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-large auth-button"
              disabled={loading || (loginWithOTP && !otpSent)}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">
                Sign up here
              </Link>
            </p>
          </div>
        </div>

        <div className="auth-info">
          <h2>Why Choose Zen Health?</h2>
          <div className="info-list">
            <div className="info-item">
              <div className="info-icon">🏥</div>
              <div className="info-content">
                <h3>24/7 Access</h3>
                <p>Get medical help whenever you need it</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">👨‍⚕️</div>
              <div className="info-content">
                <h3>Certified Doctors</h3>
                <p>Consult with verified medical professionals</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">💊</div>
              <div className="info-content">
                <h3>Medicine Delivery</h3>
                <p>Get your medicines delivered to your doorstep</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">🔬</div>
              <div className="info-content">
                <h3>Home Diagnostics</h3>
                <p>Book tests with home sample collection</p>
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

        .login-method-toggle {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 2rem;
          background: #f5f5f5;
          padding: 0.5rem;
          border-radius: 10px;
        }

        .toggle-btn {
          flex: 1;
          padding: 0.75rem;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #666;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .toggle-btn.active {
          background: var(--primary-color);
          color: white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .auth-form {
          margin-bottom: 2rem;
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
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          cursor: pointer;
          font-size: 0.9rem;
          color: var(--dark-gray);
        }

        .checkbox-label input {
          margin-right: 0.5rem;
        }

        .forgot-link {
          color: var(--primary-color);
          text-decoration: none;
          font-size: 0.9rem;
          transition: color 0.3s ease;
        }

        .forgot-link:hover {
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
        }
      `}</style>
    </div>
  );
};

export default Login;
