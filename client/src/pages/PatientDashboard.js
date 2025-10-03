import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { FaVideo, FaPills, FaFlask, FaCalendarAlt, FaUserMd, FaClock, FaCheckCircle } from 'react-icons/fa';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    consultations: 0,
    orders: 0,
    bookings: 0
  });
  const [recentConsultations, setRecentConsultations] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch patient dashboard data
      const dashboardRes = await axios.get('/api/patient/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (dashboardRes.data.success) {
        setStats({
          consultations: dashboardRes.data.stats.totalConsultations || 0,
          orders: dashboardRes.data.stats.activeOrders || 0,
          bookings: dashboardRes.data.stats.pendingTests || 0
        });
      }

      // Fetch recent consultations
      const consultationsRes = await axios.get('/api/consultations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecentConsultations(consultationsRes.data.slice(0, 3));

      // Fetch recent orders
      const ordersRes = await axios.get('/api/medicines/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecentOrders(ordersRes.data.slice(0, 3));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      icon: <FaVideo />,
      title: 'Book Consultation',
      description: 'Schedule a video consultation with a doctor',
      link: '/doctors',
      color: 'primary'
    },
    {
      icon: <FaPills />,
      title: 'Order Medicine',
      description: 'Order medicines with home delivery',
      link: '/medicines',
      color: 'secondary'
    },
    {
      icon: <FaFlask />,
      title: 'Book Diagnostic',
      description: 'Schedule diagnostic tests with home collection',
      link: '/diagnostics',
      color: 'info'
    },
    {
      icon: <FaCalendarAlt />,
      title: 'My Appointments',
      description: 'View and manage your appointments',
      link: '/consultations',
      color: 'success'
    }
  ];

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

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">
            Welcome back, {user?.name}!
          </h1>
          <p className="dashboard-subtitle">
            Here's what's happening with your health today
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon primary">
              <FaVideo />
            </div>
            <div className="stat-content">
              <h3 className="stat-number">{stats.consultations}</h3>
              <p className="stat-label">Consultations</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon secondary">
              <FaPills />
            </div>
            <div className="stat-content">
              <h3 className="stat-number">{stats.orders}</h3>
              <p className="stat-label">Medicine Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon info">
              <FaFlask />
            </div>
            <div className="stat-content">
              <h3 className="stat-number">{stats.bookings}</h3>
              <p className="stat-label">Diagnostic Bookings</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon success">
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3 className="stat-number">100%</h3>
              <p className="stat-label">Satisfaction Rate</p>
            </div>
          </div>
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

        <div className="dashboard-content">
          {/* Recent Consultations */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Recent Consultations</h2>
              <Link to="/consultations" className="view-all-link">
                View All
              </Link>
            </div>
            <div className="consultations-list">
              {recentConsultations.length > 0 ? (
                recentConsultations.map((consultation) => (
                  <div key={consultation._id} className="consultation-item">
                    <div className="consultation-info">
                      <h4 className="doctor-name">
                        Dr. {consultation.doctor?.user?.name || 'Doctor'}
                      </h4>
                      <p className="consultation-specialization">
                        {consultation.doctor?.specialization || 'General Medicine'}
                      </p>
                      <p className="consultation-date">
                        <FaCalendarAlt className="icon" />
                        {new Date(consultation.appointmentDate).toLocaleDateString()}
                      </p>
                      <p className="consultation-time">
                        <FaClock className="icon" />
                        {consultation.appointmentTime}
                      </p>
                    </div>
                    <div className="consultation-status">
                      <span className={`status-badge ${consultation.status}`}>
                        {consultation.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <FaUserMd className="empty-icon" />
                  <p>No consultations yet</p>
                  <Link to="/doctors" className="btn btn-primary">
                    Book Your First Consultation
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="dashboard-section">
            <div className="section-header">
              <h2 className="section-title">Recent Orders</h2>
              <Link to="/orders" className="view-all-link">
                View All
              </Link>
            </div>
            <div className="orders-list">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <div key={order._id} className="order-item">
                    <div className="order-info">
                      <h4 className="order-id">Order #{order._id.slice(-8)}</h4>
                      <p className="order-date">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                      <p className="order-amount">
                        ${order.finalAmount}
                      </p>
                    </div>
                    <div className="order-status">
                      <span className={`status-badge ${order.orderStatus}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <FaPills className="empty-icon" />
                  <p>No orders yet</p>
                  <Link to="/medicines" className="btn btn-primary">
                    Order Your First Medicine
                  </Link>
                </div>
              )}
            </div>
          </div>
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
          margin-bottom: 3rem;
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

        .dashboard-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .dashboard-section {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #e9ecef;
        }

        .view-all-link {
          color: var(--primary-color);
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .view-all-link:hover {
          color: var(--primary-dark);
        }

        .consultations-list,
        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .consultation-item,
        .order-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: var(--light-gray);
          border-radius: 8px;
        }

        .doctor-name,
        .order-id {
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 0.25rem;
        }

        .consultation-specialization,
        .order-date {
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 0.25rem;
        }

        .consultation-date,
        .consultation-time {
          display: flex;
          align-items: center;
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 0.25rem;
        }

        .consultation-date .icon,
        .consultation-time .icon {
          margin-right: 0.5rem;
        }

        .order-amount {
          font-weight: 600;
          color: var(--primary-color);
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .status-badge.scheduled { background: var(--warning); color: var(--white); }
        .status-badge.completed { background: var(--success); color: var(--white); }
        .status-badge.pending { background: var(--info); color: var(--white); }
        .status-badge.delivered { background: var(--success); color: var(--white); }

        .empty-state {
          text-align: center;
          padding: 2rem;
          color: var(--gray);
        }

        .empty-icon {
          font-size: 3rem;
          color: var(--primary-color);
          margin-bottom: 1rem;
        }

        @media (max-width: 768px) {
          .dashboard-content {
            grid-template-columns: 1fr;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .actions-grid {
            grid-template-columns: 1fr;
          }

          .consultation-item,
          .order-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default PatientDashboard;
