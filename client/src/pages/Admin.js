import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaUsers, FaUserMd, FaUserShield, FaChartLine, 
  FaSearch, FaEdit, FaTrash, FaUserPlus, FaTimes,
  FaCheckCircle, FaTimesCircle
} from 'react-icons/fa';
import axios from 'axios';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [permissions, setPermissions] = useState({
    role: '',
    permissions: []
  });
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    role: 'subadmin',
    permissions: []
  });

  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'subadmin')) {
      navigate('/');
    } else {
      fetchPermissions();
      fetchStats();
      fetchUsers();
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (isAuthenticated && (user?.role === 'admin' || user?.role === 'subadmin')) {
      fetchUsers();
    }
  }, [currentPage, roleFilter, search]);

  const fetchPermissions = async () => {
    try {
      const response = await axios.get('/api/admin/permissions');
      setPermissions(response.data);
    } catch (error) {
      console.error('Error fetching permissions:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/users', {
        params: { page: currentPage, role: roleFilter, search }
      });
      setUsers(response.data.users);
      setTotalPages(response.data.totalPages);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      setLoading(false);
    }
  };

  const hasPermission = (permission) => {
    if (permissions.role === 'admin') return true;
    return permissions.permissions?.includes(permission);
  };

  const canEditUser = (userItem) => {
    // Must have edit permission
    if (!hasPermission('edit_users')) return false;
    
    // Sub-admins cannot edit admin or subadmin users
    if (permissions.role === 'subadmin' && (userItem.role === 'admin' || userItem.role === 'subadmin')) {
      return false;
    }
    
    return true;
  };

  const canDeleteUser = (userItem) => {
    // Must have delete permission
    if (!hasPermission('delete_users')) return false;
    
    // Cannot delete admin users
    if (userItem.role === 'admin') return false;
    
    // Sub-admins cannot delete other sub-admins
    if (permissions.role === 'subadmin' && userItem.role === 'subadmin') {
      return false;
    }
    
    return true;
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleCreateSubAdmin = () => {
    if (!hasPermission('create_subadmin')) {
      alert('You do not have permission to create sub-admins');
      return;
    }
    setModalType('create');
    setFormData({
      name: '',
      phone: '',
      email: '',
      password: '',
      role: 'subadmin',
      permissions: ['view_users']
    });
    setShowModal(true);
  };

  const handleEditUser = (userItem) => {
    if (!canEditUser(userItem)) {
      alert('You do not have permission to edit this user');
      return;
    }
    setModalType('edit');
    setSelectedUser(userItem);
    setFormData({
      role: userItem.role,
      isActive: userItem.isActive,
      permissions: userItem.permissions || []
    });
    setShowModal(true);
  };

  const handleDeleteUser = async (userId) => {
    const userToDelete = users.find(u => u._id === userId);
    
    if (!canDeleteUser(userToDelete)) {
      alert('You do not have permission to delete this user');
      return;
    }

    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/admin/users/${userId}`);
        alert('User deleted successfully');
        fetchUsers();
        fetchStats();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'create') {
        if (!hasPermission('create_subadmin')) {
          alert('You do not have permission to create sub-admins');
          return;
        }
        await axios.post('/api/admin/subadmin', formData);
        alert('Sub-admin created successfully');
      } else {
        if (!canEditUser(selectedUser)) {
          alert('You do not have permission to edit this user');
          return;
        }
        await axios.put(`/api/admin/users/${selectedUser._id}`, formData);
        alert('User updated successfully');
      }
      setShowModal(false);
      fetchUsers();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving user');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      const permission = value;
      setFormData(prev => ({
        ...prev,
        permissions: checked 
          ? [...prev.permissions, permission]
          : prev.permissions.filter(p => p !== permission)
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  return (
    <>
      <div className="admin-dashboard">
        <div className="admin-container">
          {/* Header */}
          <div className="admin-header">
            <div className="header-content">
              <h1>Admin Dashboard</h1>
              <p>Manage users and system settings</p>
            </div>
            {hasPermission('create_subadmin') && (
              <button className="btn btn-primary" onClick={handleCreateSubAdmin}>
                <FaUserPlus /> <span className="btn-text">Create Sub-Admin</span>
              </button>
            )}
          </div>

          {/* Statistics Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon users">
                <FaUsers />
              </div>
              <div className="stat-info">
                <h3>{stats.totalUsers || 0}</h3>
                <p>Total Users</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon patients">
                <FaUsers />
              </div>
              <div className="stat-info">
                <h3>{stats.totalPatients || 0}</h3>
                <p>Patients</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon doctors">
                <FaUserMd />
              </div>
              <div className="stat-info">
                <h3>{stats.totalDoctors || 0}</h3>
                <p>Doctors</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon admins">
                <FaUserShield />
              </div>
              <div className="stat-info">
                <h3>{stats.totalAdmins || 0}</h3>
                <p>Admins</p>
              </div>
            </div>
          </div>

          {/* Users Management */}
          <div className="users-section">
            <div className="section-header">
              <h2>User Management</h2>
            </div>

            {/* Filters */}
            <div className="filters">
              <div className="search-box">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={search}
                  onChange={handleSearch}
                />
              </div>

              <select value={roleFilter} onChange={handleRoleFilter} className="role-filter">
                <option value="">All Roles</option>
                <option value="patient">Patients</option>
                <option value="doctor">Doctors</option>
                <option value="admin">Admins</option>
                <option value="subadmin">Sub-Admins</option>
              </select>
            </div>

            {/* Users Table */}
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading users...</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th className="hide-mobile">Phone</th>
                      <th className="hide-mobile">Email</th>
                      <th>Role</th>
                      <th className="hide-tablet">Status</th>
                      <th className="hide-tablet">Registered</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(userItem => (
                      <tr key={userItem._id}>
                        <td>
                          <div className="user-info">
                            <div className="user-avatar">
                              {userItem.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="user-details-mobile">
                              <span className="user-name">{userItem.name}</span>
                              <span className="mobile-phone">{userItem.phone}</span>
                            </div>
                          </div>
                        </td>
                        <td className="hide-mobile">{userItem.phone}</td>
                        <td className="hide-mobile">{userItem.email || 'N/A'}</td>
                        <td>
                          <span className={`role-badge ${userItem.role}`}>
                            {userItem.role}
                          </span>
                        </td>
                        <td className="hide-tablet">
                          {userItem.isActive ? (
                            <span className="status-active">
                              <FaCheckCircle /> Active
                            </span>
                          ) : (
                            <span className="status-inactive">
                              <FaTimesCircle /> Inactive
                            </span>
                          )}
                        </td>
                        <td className="hide-tablet">{new Date(userItem.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            {canEditUser(userItem) && (
                              <button 
                                className="btn-icon edit"
                                onClick={() => handleEditUser(userItem)}
                                title="Edit User"
                              >
                                <FaEdit />
                              </button>
                            )}
                            {canDeleteUser(userItem) && (
                              <button 
                                className="btn-icon delete"
                                onClick={() => handleDeleteUser(userItem._id)}
                                title="Delete User"
                              >
                                <FaTrash />
                              </button>
                            )}
                            {!canEditUser(userItem) && !canDeleteUser(userItem) && (
                              <span className="no-permission">View Only</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span className="pagination-info">Page {currentPage} of {totalPages}</span>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalType === 'create' ? 'Create Sub-Admin' : 'Edit User'}
              </h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              {modalType === 'create' ? (
                <>
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email (Optional)</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter password (min 6 characters)"
                      required
                      minLength="6"
                    />
                  </div>

                  <div className="form-group">
                    <label>Permissions</label>
                    <div className="permissions">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          value="view_users"
                          checked={formData.permissions.includes('view_users')}
                          onChange={handleChange}
                        />
                        View Users
                      </label>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          value="edit_users"
                          checked={formData.permissions.includes('edit_users')}
                          onChange={handleChange}
                        />
                        Edit Users
                      </label>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          value="delete_users"
                          checked={formData.permissions.includes('delete_users')}
                          onChange={handleChange}
                        />
                        Delete Users
                      </label>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Only admin can change roles */}
                  {permissions.role === 'admin' && (
                    <div className="form-group">
                      <label>Role</label>
                      <select
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="patient">Patient</option>
                        <option value="doctor">Doctor</option>
                        <option value="subadmin">Sub-Admin</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  )}

                  <div className="form-group">
                    <label>Status</label>
                    <select
                      name="isActive"
                      value={formData.isActive}
                      onChange={handleChange}
                    >
                      <option value={true}>Active</option>
                      <option value={false}>Inactive</option>
                    </select>
                  </div>

                  {/* Only admin can change permissions */}
                  {permissions.role === 'admin' && (formData.role === 'subadmin' || formData.role === 'admin') && (
                    <div className="form-group">
                      <label>Permissions</label>
                      <div className="permissions">
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            value="view_users"
                            checked={formData.permissions?.includes('view_users')}
                            onChange={handleChange}
                          />
                          View Users
                        </label>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            value="edit_users"
                            checked={formData.permissions?.includes('edit_users')}
                            onChange={handleChange}
                          />
                          Edit Users
                        </label>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            value="delete_users"
                            checked={formData.permissions?.includes('delete_users')}
                            onChange={handleChange}
                          />
                          Delete Users
                        </label>
                      </div>
                    </div>
                  )}

                  {permissions.role === 'subadmin' && (
                    <div className="info-message">
                      <p>As a sub-admin, you can only change user status.</p>
                    </div>
                  )}
                </>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {modalType === 'create' ? 'Create' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        /* All existing styles remain exactly the same... */
        * {
          box-sizing: border-box;
        }

        .admin-dashboard {
          min-height: 100vh;
          background: #f5f7fa;
          padding: 2rem;
        }

        .admin-container {
          max-width: 1400px;
          margin: 0 auto;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .header-content h1 {
          font-size: 2rem;
          color: #2c3e50;
          margin-bottom: 0.5rem;
        }

        .header-content p {
          color: #7f8c8d;
          font-size: 0.95rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          color: white;
          flex-shrink: 0;
        }

        .stat-icon.users { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
        .stat-icon.patients { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
        .stat-icon.doctors { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
        .stat-icon.admins { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

        .stat-info h3 {
          font-size: 2rem;
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 0.25rem;
        }

        .stat-info p {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .users-section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .section-header {
          margin-bottom: 1.5rem;
        }

        .section-header h2 {
          font-size: 1.5rem;
          color: #2c3e50;
        }

        .filters {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .search-box {
          flex: 1;
          min-width: 250px;
          position: relative;
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: #f5f7fa;
          border-radius: 8px;
        }

        .search-box svg {
          color: #7f8c8d;
          flex-shrink: 0;
        }

        .search-box input {
          flex: 1;
          border: none;
          background: none;
          outline: none;
          font-size: 0.95rem;
          width: 100%;
        }

        .role-filter {
          padding: 0.75rem 1rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 0.95rem;
          cursor: pointer;
          background: white;
          min-width: 150px;
        }

        .table-container {
          overflow-x: auto;
          margin: 0 -2rem;
          padding: 0 2rem;
        }

        .users-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 600px;
        }

        .users-table th,
        .users-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid #f0f0f0;
        }

        .users-table th {
          background: #f8f9fa;
          font-weight: 600;
          color: #2c3e50;
          white-space: nowrap;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-details-mobile {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .user-name {
          font-weight: 500;
          color: #2c3e50;
        }

        .mobile-phone {
          font-size: 0.85rem;
          color: #7f8c8d;
          display: none;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          flex-shrink: 0;
        }

        .role-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
          text-transform: capitalize;
          white-space: nowrap;
        }

        .role-badge.patient { background: #e3f2fd; color: #1976d2; }
        .role-badge.doctor { background: #f3e5f5; color: #7b1fa2; }
        .role-badge.admin { background: #e8f5e9; color: #388e3c; }
        .role-badge.subadmin { background: #fff3e0; color: #f57c00; }

        .status-active,
        .status-inactive {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          white-space: nowrap;
        }

        .status-active { color: #4caf50; }
        .status-inactive { color: #f44336; }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .btn-icon {
          padding: 0.5rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-icon.edit {
          background: #e3f2fd;
          color: #1976d2;
        }

        .btn-icon.delete {
          background: #ffebee;
          color: #d32f2f;
        }

        .btn-icon:hover {
          transform: translateY(-2px);
        }

        .no-permission {
          color: #95a5a6;
          font-size: 0.85rem;
          font-style: italic;
        }

        .info-message {
          background: #e3f2fd;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .info-message p {
          color: #1976d2;
          margin: 0;
          font-size: 0.9rem;
        }

        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1rem;
          margin-top: 2rem;
          flex-wrap: wrap;
        }

        .pagination-btn {
          padding: 0.5rem 1rem;
          border: 1px solid #e0e0e0;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s;
        }

        .pagination-btn:hover:not(:disabled) {
          background: #f5f7fa;
          border-color: #4A90E2;
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-info {
          color: #7f8c8d;
          font-size: 0.9rem;
        }

        .loading {
          text-align: center;
          padding: 3rem;
          color: #7f8c8d;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #4A90E2;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          background: white;
          border-radius: 12px;
          width: 100%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #f0f0f0;
        }

        .modal-header h2 {
          font-size: 1.5rem;
          color: #2c3e50;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #7f8c8d;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          transition: background 0.3s;
        }

        .close-btn:hover {
          background: #f5f7fa;
        }

        .modal-form {
          padding: 1.5rem;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #2c3e50;
          font-size: 0.95rem;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 0.95rem;
          transition: border-color 0.3s;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #4A90E2;
        }

        .permissions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: background 0.3s;
        }

        .checkbox-label:hover {
          background: #f5f7fa;
        }

        .checkbox-label input[type="checkbox"] {
          width: auto;
          cursor: pointer;
        }

        .modal-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2rem;
          flex-wrap: wrap;
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .btn-secondary {
          background: #f5f7fa;
          color: #7f8c8d;
          border: 1px solid #e0e0e0;
        }

        .btn-secondary:hover {
          background: #e9ecef;
        }

        @media (max-width: 1024px) {
          .hide-tablet {
            display: none;
          }
        }

        @media (max-width: 768px) {
          .admin-dashboard {
            padding: 1rem;
          }

          .hide-mobile {
            display: none;
          }

          .mobile-phone {
            display: block;
          }

          .admin-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-content h1 {
            font-size: 1.5rem;
          }

          .btn-text {
            display: none;
          }

          .stats-grid {
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
            gap: 1rem;
          }

          .stat-card {
            flex-direction: column;
            text-align: center;
            padding: 1rem;
          }

          .stat-icon {
            width: 50px;
            height: 50px;
            font-size: 1.25rem;
          }

          .stat-info h3 {
            font-size: 1.5rem;
          }

          .stat-info p {
            font-size: 0.85rem;
          }

          .users-section {
            padding: 1rem;
          }

          .table-container {
            margin: 0 -1rem;
            padding: 0 1rem;
          }

          .filters {
            flex-direction: column;
          }

          .search-box,
          .role-filter {
            width: 100%;
          }

          .users-table th,
          .users-table td {
            padding: 0.75rem 0.5rem;
            font-size: 0.9rem;
          }

          .modal-content {
            max-height: 85vh;
          }

          .modal-header h2 {
            font-size: 1.25rem;
          }

          .modal-form {
            padding: 1rem;
          }

          .modal-actions {
            flex-direction: column;
          }

          .btn {
            width: 100%;
            justify-content: center;
          }
        }

        @media (max-width: 480px) {
          .admin-dashboard {
            padding: 0.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .stat-card {
            flex-direction: row;
            text-align: left;
          }

          .pagination {
            flex-direction: column;
            gap: 0.5rem;
          }

          .pagination-btn {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};

export default Admin;
