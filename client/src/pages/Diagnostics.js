import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { FaSearch, FaFilter, FaFlask, FaCalendarAlt, FaHome, FaClock } from 'react-icons/fa';

const Diagnostics = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [diagnostics, setDiagnostics] = useState([]);
  const [filteredDiagnostics, setFilteredDiagnostics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  useEffect(() => {
    filterDiagnostics();
  }, [searchTerm, selectedCategory, diagnostics]);

  const fetchDiagnostics = async () => {
    try {
      const [diagnosticsRes, categoriesRes] = await Promise.all([
        axios.get('/api/diagnostics'),
        axios.get('/api/diagnostics/categories')
      ]);
      
      setDiagnostics(diagnosticsRes.data);
      setFilteredDiagnostics(diagnosticsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching diagnostics:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDiagnostics = () => {
    let filtered = diagnostics;

    if (searchTerm) {
      filtered = filtered.filter(diagnostic =>
        diagnostic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        diagnostic.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(diagnostic =>
        diagnostic.category === selectedCategory
      );
    }

    setFilteredDiagnostics(filtered);
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
  };

  const handleBookTest = (diagnosticId) => {
    if (!isAuthenticated) {
      alert('Please login to book a test');
      navigate('/login');
      return;
    }
    navigate(`/bookings/book/${diagnosticId}`);
  };

  if (loading) {
    return (
      <div className="diagnostics-loading">
        <div className="spinner"></div>
        <p>Loading diagnostic tests...</p>
        <style jsx>{`
          .diagnostics-loading {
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
    <div className="diagnostics-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Book Diagnostic Tests</h1>
          <p className="page-subtitle">
            Get diagnostic tests with home sample collection and quick report delivery
          </p>
        </div>

        {/* Search and Filters */}
        <div className="search-filters">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search diagnostic tests..."
              value={searchTerm}
              onChange={handleSearch}
              className="search-input"
            />
          </div>

          <div className="filters">
            <div className="filter-group">
              <FaFilter className="filter-icon" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                <option value="">All Categories</option>
                {categories.map((category, index) => (
                  <option key={index} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {(searchTerm || selectedCategory) && (
              <button onClick={clearFilters} className="clear-filters-btn">
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="results-info">
          <p>
            Showing {filteredDiagnostics.length} of {diagnostics.length} diagnostic tests
          </p>
        </div>

        {/* Diagnostics Grid */}
        <div className="diagnostics-grid">
          {filteredDiagnostics.length > 0 ? (
            filteredDiagnostics.map((diagnostic) => (
              <div key={diagnostic._id} className="diagnostic-card">
                <div className="diagnostic-header">
                  <div className="diagnostic-icon">
                    <FaFlask />
                  </div>
                  <div className="diagnostic-category">
                    {diagnostic.category}
                  </div>
                </div>

                <div className="diagnostic-info">
                  <h3 className="diagnostic-name">{diagnostic.name}</h3>
                  
                  {diagnostic.description && (
                    <p className="diagnostic-description">
                      {diagnostic.description}
                    </p>
                  )}

                  <div className="diagnostic-details">
                    <div className="detail-item">
                      <FaHome className="detail-icon" />
                      <span className="detail-label">Sample Type:</span>
                      <span className="detail-value">{diagnostic.sampleType}</span>
                    </div>
                    
                    <div className="detail-item">
                      <FaClock className="detail-icon" />
                      <span className="detail-label">Duration:</span>
                      <span className="detail-value">{diagnostic.duration}</span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Home Collection:</span>
                      <span className={`detail-value ${diagnostic.isHomeCollection ? 'available' : 'not-available'}`}>
                        {diagnostic.isHomeCollection ? 'Available' : 'Lab Only'}
                      </span>
                    </div>
                  </div>

                  {diagnostic.preparation && (
                    <div className="preparation-info">
                      <h4>Preparation Required:</h4>
                      <p>{diagnostic.preparation}</p>
                    </div>
                  )}
                </div>

                <div className="diagnostic-pricing">
                  <div className="price-section">
                    <div className="price">৳{diagnostic.price}</div>
                    <div className="price-label">per test</div>
                  </div>

                  <div className="diagnostic-actions">
                    <Link
                      to={`/diagnostics/${diagnostic._id}`}
                      className="btn btn-outline"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => handleBookTest(diagnostic._id)}
                      className="btn btn-primary"
                    >
                      <FaCalendarAlt className="btn-icon" />
                      Book Test
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <FaFlask className="no-results-icon" />
              <h3>No diagnostic tests found</h3>
              <p>Try adjusting your search criteria</p>
              <button onClick={clearFilters} className="btn btn-primary">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .diagnostics-page {
          padding: 2rem 0;
          min-height: 80vh;
        }

        .page-header {
          text-align: center;
          margin-bottom: 3rem;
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

        .search-filters {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
        }

        .search-bar {
          position: relative;
          margin-bottom: 1.5rem;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--gray);
        }

        .search-input {
          width: 100%;
          padding: 1rem 1rem 1rem 3rem;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          font-size: 1rem;
          transition: border-color 0.3s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary-color);
        }

        .filters {
          display: flex;
          gap: 1rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-icon {
          color: var(--gray);
        }

        .filter-select {
          padding: 0.75rem 1rem;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          font-size: 1rem;
          background: var(--white);
          cursor: pointer;
        }

        .clear-filters-btn {
          padding: 0.75rem 1.5rem;
          background: var(--danger);
          color: var(--white);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: background-color 0.3s ease;
        }

        .clear-filters-btn:hover {
          background: #c82333;
        }

        .results-info {
          margin-bottom: 2rem;
          color: var(--gray);
        }

        .diagnostics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }

        .diagnostic-card {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          display: flex;
          flex-direction: column;
        }

        .diagnostic-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .diagnostic-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .diagnostic-icon {
          width: 50px;
          height: 50px;
          background: var(--primary-color);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--white);
          font-size: 1.5rem;
        }

        .diagnostic-category {
          background: var(--secondary-light);
          color: var(--secondary-dark);
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .diagnostic-info {
          flex: 1;
          margin-bottom: 1.5rem;
        }

        .diagnostic-name {
          font-size: 1.3rem;
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 0.5rem;
        }

        .diagnostic-description {
          color: var(--gray);
          line-height: 1.6;
          margin-bottom: 1rem;
        }

        .diagnostic-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .detail-icon {
          color: var(--primary-color);
          width: 16px;
        }

        .detail-label {
          color: var(--gray);
          font-size: 0.9rem;
          min-width: 100px;
        }

        .detail-value {
          font-weight: 500;
          color: var(--dark-gray);
        }

        .detail-value.available {
          color: var(--success);
        }

        .detail-value.not-available {
          color: var(--danger);
        }

        .preparation-info {
          background: var(--light-gray);
          padding: 1rem;
          border-radius: 8px;
          margin-top: 1rem;
        }

        .preparation-info h4 {
          color: var(--primary-color);
          font-size: 1rem;
          margin-bottom: 0.5rem;
        }

        .preparation-info p {
          color: var(--dark-gray);
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .diagnostic-pricing {
          border-top: 1px solid #e9ecef;
          padding-top: 1.5rem;
        }

        .price-section {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .price {
          font-size: 2rem;
          font-weight: 700;
          color: var(--primary-color);
        }

        .price-label {
          color: var(--gray);
          font-size: 0.9rem;
        }

        .diagnostic-actions {
          display: flex;
          gap: 0.75rem;
        }

        .diagnostic-actions .btn {
          flex: 1;
          text-align: center;
        }

        .btn-icon {
          margin-right: 0.5rem;
        }

        .no-results {
          grid-column: 1 / -1;
          text-align: center;
          padding: 3rem;
          color: var(--gray);
        }

        .no-results-icon {
          font-size: 4rem;
          color: var(--primary-color);
          margin-bottom: 1rem;
        }

        .no-results h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
          color: var(--dark-gray);
        }

        @media (max-width: 768px) {
          .diagnostics-grid {
            grid-template-columns: 1fr;
          }

          .filters {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-group {
            justify-content: center;
          }

          .diagnostic-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Diagnostics;
