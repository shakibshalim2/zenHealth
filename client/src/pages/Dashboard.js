import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import DoctorDashboard from './DoctorDashboard';
import PatientDashboard from './PatientDashboard';

const Dashboard = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
        <style jsx>{`
          .dashboard-loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 50vh;
          }

          .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid var(--primary-color);
            border-radius: 50%;
            width: 50px;
            height: 50px;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Route to appropriate dashboard based on user role
  if (user.role === 'doctor') {
    return <DoctorDashboard />;
  } else if (user.role === 'patient' || user.role === 'user') {
    return <PatientDashboard />;
  } else if (user.role === 'admin' || user.role === 'subadmin') {
    // Redirect to admin panel
    window.location.href = '/admin.html';
    return null;
  } else {
    return (
      <div className="dashboard-loading">
        <p style={{ color: 'red', fontSize: '1.2rem' }}>Invalid user role</p>
        <button
          onClick={() => navigate('/')}
          className="btn btn-primary"
          style={{ marginTop: '1rem' }}
        >
          Go to Home
        </button>
      </div>
    );
  }
};

export default Dashboard;
