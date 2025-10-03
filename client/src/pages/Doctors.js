import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaStar, FaUserMd, FaClock, FaVideo, FaFilter } from 'react-icons/fa';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [specializations, setSpecializations] = useState([]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const [doctorsRes, specializationsRes] = await Promise.all([
          axios.get('/api/doctors'),
          axios.get('/api/doctors/specializations')
        ]);
        
        setDoctors(doctorsRes.data);
        setFilteredDoctors(doctorsRes.data);
        setSpecializations(specializationsRes.data);
      } catch (error) {
        console.error('Error fetching doctors:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    let filtered = doctors;

    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSpecialization) {
      filtered = filtered.filter(doctor =>
        doctor.specialization === selectedSpecialization
      );
    }

    setFilteredDoctors(filtered);
  }, [searchTerm, selectedSpecialization, doctors]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSpecializationChange = (e) => {
    setSelectedSpecialization(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSpecialization('');
  };

  if (loading) {
    return (
      <div className="doctors-loading">
        <div className="spinner"></div>
        <p>Loading doctors...</p>
      </div>
    );
  }

  return (
    <div className="doctors-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Find Your Doctor</h1>
          <p className="page-subtitle">
            Connect with certified healthcare professionals for online consultations
          </p>
        </div>

        {/* Search and Filters */}
        <div className="search-filters">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search doctors by name or specialization..."
              value={searchTerm}
              onChange={handleSearch}
              className="search-input"
            />
          </div>

          <div className="filters">
            <div className="filter-group">
              <FaFilter className="filter-icon" />
              <select
                value={selectedSpecialization}
                onChange={handleSpecializationChange}
                className="filter-select"
              >
                <option value="">All Specializations</option>
                {specializations.map((spec, index) => (
                  <option key={index} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            {(searchTerm || selectedSpecialization) && (
              <button onClick={clearFilters} className="clear-filters-btn">
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="results-info">
          <p>
            Showing {filteredDoctors.length} of {doctors.length} doctors
          </p>
        </div>

        {/* Doctors Grid */}
        <div className="doctors-grid">
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map((doctor) => (
              <div key={doctor._id} className="doctor-card">
                <div className="doctor-avatar">
                  {doctor.user.avatar ? (
                    <img src={doctor.user.avatar} alt={doctor.user.name} />
                  ) : (
                    <FaUserMd className="avatar-icon" />
                  )}
                </div>

                <div className="doctor-info">
                  <h3 className="doctor-name">Dr. {doctor.user.name}</h3>
                  <p className="doctor-specialization">{doctor.specialization}</p>
                  <p className="doctor-experience">{doctor.experience} years experience</p>
                  
                  <div className="doctor-rating">
                    <div className="stars">
                      {[...Array(5)].map((_, i) => (
                        <FaStar
                          key={i}
                          className={`star ${i < Math.floor(doctor.rating.average) ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                    <span className="rating-text">
                      {doctor.rating.average.toFixed(1)} ({doctor.rating.count} reviews)
                    </span>
                  </div>

                  <div className="doctor-details">
                    <div className="consultation-fee">
                      <span className="fee-label">Consultation Fee:</span>
                      <span className="fee-amount">${doctor.consultationFee}</span>
                    </div>
                    
                    {doctor.languages && doctor.languages.length > 0 && (
                      <div className="languages">
                        <span className="languages-label">Languages:</span>
                        <span className="languages-list">
                          {doctor.languages.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>

                  {doctor.bio && (
                    <p className="doctor-bio">{doctor.bio}</p>
                  )}
                </div>

                <div className="doctor-actions">
                  <Link
                    to={`/doctors/${doctor._id}`}
                    className="btn btn-outline"
                  >
                    View Profile
                  </Link>
                  <Link
                    to={`/book-consultation/${doctor._id}`}
                    className="btn btn-primary"
                  >
                    <FaVideo className="btn-icon" />
                    Book Consultation
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <FaUserMd className="no-results-icon" />
              <h3>No doctors found</h3>
              <p>Try adjusting your search criteria</p>
              <button onClick={clearFilters} className="btn btn-primary">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .doctors-page {
          padding: 2rem 0;
          min-height: 80vh;
        }

        .doctors-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 50vh;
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

        .doctors-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }

        .doctor-card {
          background: var(--white);
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .doctor-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .doctor-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: var(--light-gray);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          overflow: hidden;
        }

        .doctor-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .avatar-icon {
          font-size: 2rem;
          color: var(--primary-color);
        }

        .doctor-info {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .doctor-name {
          font-size: 1.3rem;
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 0.5rem;
        }

        .doctor-specialization {
          color: var(--primary-color);
          font-weight: 500;
          margin-bottom: 0.25rem;
        }

        .doctor-experience {
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .doctor-rating {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .stars {
          display: flex;
          gap: 0.25rem;
        }

        .star {
          color: #ddd;
          font-size: 0.9rem;
        }

        .star.filled {
          color: var(--accent-color);
        }

        .rating-text {
          font-size: 0.9rem;
          color: var(--gray);
        }

        .doctor-details {
          text-align: left;
          margin-bottom: 1rem;
        }

        .consultation-fee {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .fee-label {
          color: var(--gray);
        }

        .fee-amount {
          font-weight: 600;
          color: var(--primary-color);
        }

        .languages {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .languages-label {
          color: var(--gray);
        }

        .languages-list {
          color: var(--dark-gray);
        }

        .doctor-bio {
          color: var(--gray);
          font-size: 0.9rem;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .doctor-actions {
          display: flex;
          gap: 0.75rem;
        }

        .doctor-actions .btn {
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
          .doctors-grid {
            grid-template-columns: 1fr;
          }

          .filters {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-group {
            justify-content: center;
          }

          .doctor-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Doctors;
