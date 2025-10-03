import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
  FaUserMd,
  FaCalendarAlt,
  FaUsers,
  FaChartLine,
  FaVideo,
  FaPrescriptionBottleAlt,
  FaClock,
  FaStar,
  FaClipboardList,
  FaBell,
  FaCheckCircle,
  FaTimesCircle
} from 'react-icons/fa';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingConsultations: 0,
    completedToday: 0,
    rating: 4.8,
    totalReviews: 0
  });
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctorDashboard();
  }, []);

  const fetchDoctorDashboard = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/doctor/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => ({ data: { success: false } }));
      
      if (response.data.success) {
        setStats(response.data.stats);
        setAppointments(response.data.appointments || []);
      }
    } catch (error) {
      console.error('Error fetching doctor dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartConsultation = (appointmentId) => {
    window.location.href = `/consultation/${appointmentId}`;
  };

  const handleViewPatient = (patientId) => {
    window.location.href = `/patient/${patientId}`;
  };

  const statCards = [
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: <FaCalendarAlt />,
      color: 'primary'
    },
    {
      title: 'Total Patients',
      value: stats.totalPatients,
      icon: <FaUsers />,
      color: 'secondary'
    },
    {
      title: 'Pending Consultations',
      value: stats.pendingConsultations,
      icon: <FaClock />,
      color: 'info'
    },
    {
      title: 'Completed Today',
      value: stats.completedToday,
      icon: <FaCheckCircle />,
      color: 'success'
    }
  ];

  const quickActions = [
    {
      title: 'Start Consultation',
      description: 'Begin video consultation',
      icon: <FaVideo />,
      link: '/consultations',
      color: 'primary'
    },
    {
      title: 'View Appointments',
      description: 'Check schedule',
      icon: <FaCalendarAlt />,
      link: '/doctor/appointments',
      color: 'secondary'
    },
    {
      title: 'Patient Records',
      description: 'Access patient history',
      icon: <FaClipboardList />,
      link: '/doctor/patients',
      color: 'info'
    },
    {
      title: 'Prescriptions',
      description: 'Manage prescriptions',
      icon: <FaPrescriptionBottleAlt />,
      link: '/doctor/prescriptions',
      color: 'success'
    }
  ];

  if (loading) {
    return (
      <>
        <div className="dashboard-loading">
          <div className="spinner"></div>
          <p>Loading doctor dashboard...</p>
        </div>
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
      </>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">
            Welcome, Dr. {user?.name || 'Doctor'}! 👨‍⚕️
          </h1>
          <p className="dashboard-subtitle">
            Here's your schedule and patient overview for today
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          {statCards.map((stat, index) => (
            <div key={index} className="stat-card">
              <div className={`stat-icon ${stat.color}`}>
                {stat.icon}
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stat.value}</h3>
                <p className="stat-label">{stat.title}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Rating Card */}
        <div className="rating-card">
          <div className="rating-content">
            <h3 className="rating-title">Your Rating</h3>
            <div className="rating-display">
              <FaStar className="star-icon" />
              <span className="rating-value">{stats.rating.toFixed(1)}</span>
              <span className="rating-reviews">({stats.totalReviews} reviews)</span>
            </div>
          </div>
          <FaChartLine className="chart-icon" />
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2 className="section-title">Quick Actions</h2>
          <div className="actions-grid">
            {quickActions.map((action, index) => (
              <Link key={index} to={action.link} className="action-card">
                <div className={`action-icon ${action.color}`}>
                  {action.icon}
                </div>
                <h3 className="action-title">{action.title}</h3>
                <p className="action-description">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Today's Appointments</h2>
            <FaBell className="bell-icon" />
          </div>

          {appointments.length > 0 ? (
            <div className="appointments-list">
              {appointments.map((appointment, index) => (
                <div key={index} className="appointment-card">
                  <div className="appointment-info">
                    <div className="patient-avatar">
                      {appointment.patientName?.charAt(0) || 'P'}
                    </div>
                    <div className="appointment-details">
                      <h3 className="patient-name">{appointment.patientName}</h3>
                      <p className="patient-meta">
                        {appointment.patientAge} years • {appointment.patientGender}
                      </p>
                      <p className="appointment-time">
                        <FaClock /> {appointment.time}
                      </p>
                      <p className="appointment-reason">
                        <strong>Reason:</strong> {appointment.reason}
                      </p>
                      <span className={`type-badge ${appointment.type}`}>
                        {appointment.type === 'video' ? 'Video Call' : 'In-person'}
                      </span>
                    </div>
                  </div>
                  <div className="appointment-actions">
                    {appointment.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStartConsultation(appointment._id)}
                          className="btn btn-primary"
                        >
                          Start Consultation
                        </button>
                        <button
                          onClick={() => handleViewPatient(appointment.patientId)}
                          className="btn btn-outline"
                        >
                          View Details
                        </button>
                      </>
                    )}
                    {appointment.status === 'completed' && (
                      <span className="status-badge completed">
                        <FaCheckCircle /> Completed
                      </span>
                    )}
                    {appointment.status === 'cancelled' && (
                      <span className="status-badge cancelled">
                        <FaTimesCircle /> Cancelled
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FaCalendarAlt className="empty-icon" />
              <p>No appointments scheduled for today</p>
            </div>
          )}
        </div>

        {/* Professional Tip */}
        <div className="tip-card">
          <h3>💼 Professional Tip</h3>
          <p>Remember to update patient records after each consultation for accurate medical history!</p>
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          padding: 2rem 0;
          min-height: 80vh;
        }

        .dashboard-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .dashboard-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 0.5rem;
        }

        .dashboard-subtitle {
          font-size: 1.2rem;
          color: var(--gray);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: center;
          gap: 1.5rem;
          transition: transform 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          color: var(--white);
        }

        .stat-icon.primary { background: var(--primary-color); }
        .stat-icon.secondary { background: var(--secondary-dark); }
        .stat-icon.info { background: var(--info); }
        .stat-icon.success { background: var(--success); }

        .stat-number {
          font-size: 2rem;
          font-weight: 700;
          color: var(--dark-gray);
          margin-bottom: 0.25rem;
        }

        .stat-label {
          color: var(--gray);
          font-weight: 500;
        }

        .rating-card {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 16px;
          padding: 2rem;
          margin-bottom: 3rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }

        .rating-title {
          font-size: 1.3rem;
          margin-bottom: 1rem;
        }

        .rating-display {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .star-icon {
          font-size: 2rem;
        }

        .rating-value {
          font-size: 2.5rem;
          font-weight: 700;
        }

        .rating-reviews {
          opacity: 0.9;
        }

        .chart-icon {
          font-size: 4rem;
          opacity: 0.3;
        }

        .quick-actions {
          margin-bottom: 3rem;
        }

        .section-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: var(--primary-color);
          margin-bottom: 1.5rem;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .action-card {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          text-decoration: none;
          color: inherit;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .action-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .action-icon {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          color: var(--white);
          margin: 0 auto 1rem;
        }

        .action-icon.primary { background: var(--primary-color); }
        .action-icon.secondary { background: var(--secondary-dark); }
        .action-icon.info { background: var(--info); }
        .action-icon.success { background: var(--success); }

        .action-title {
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: var(--dark-gray);
        }

        .action-description {
          color: var(--gray);
          line-height: 1.5;
        }

        .dashboard-section {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .bell-icon {
          color: var(--gray);
          font-size: 1.3rem;
        }

        .appointments-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .appointment-card {
          border: 2px solid #e9ecef;
          border-radius: 12px;
          padding: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: box-shadow 0.3s ease;
        }

        .appointment-card:hover {
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        }

        .appointment-info {
          display: flex;
          gap: 1rem;
          flex: 1;
        }

        .patient-avatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: var(--primary-color);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .appointment-details {
          flex: 1;
        }

        .patient-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 0.25rem;
        }

        .patient-meta {
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
        }

        .appointment-time {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
        }

        .appointment-reason {
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
        }

        .type-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .type-badge.video {
          background: var(--info);
          color: white;
        }

        .type-badge.inperson {
          background: var(--success);
          color: white;
        }

        .appointment-actions {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          text-align: center;
        }

        .btn-primary {
          background: var(--primary-color);
          color: white;
        }

        .btn-primary:hover {
          background: var(--primary-dark);
        }

        .btn-outline {
          background: transparent;
          border: 2px solid var(--primary-color);
          color: var(--primary-color);
        }

        .btn-outline:hover {
          background: var(--primary-color);
          color: white;
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .status-badge.completed {
          background: var(--success);
          color: white;
        }

        .status-badge.cancelled {
          background: var(--danger);
          color: white;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: var(--gray);
        }

        .empty-icon {
          font-size: 4rem;
          color: var(--primary-color);
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .tip-card {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          border-radius: 16px;
          padding: 2rem;
          color: white;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }

        .tip-card h3 {
          font-size: 1.3rem;
          margin-bottom: 0.5rem;
        }

        .tip-card p {
          opacity: 0.95;
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .actions-grid {
            grid-template-columns: 1fr;
          }

          .appointment-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .appointment-actions {
            width: 100%;
          }

          .btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default DoctorDashboard;
