import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaFilter, FaShoppingCart, FaPills, FaStar } from 'react-icons/fa';

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [prescriptionFilter, setPrescriptionFilter] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const [medicinesRes, categoriesRes] = await Promise.all([
          axios.get('/api/medicines'),
          axios.get('/api/medicines/categories')
        ]);
        
        setMedicines(medicinesRes.data);
        setFilteredMedicines(medicinesRes.data);
        setCategories(categoriesRes.data);
      } catch (error) {
        console.error('Error fetching medicines:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMedicines();
  }, []);

  useEffect(() => {
    let filtered = medicines;

    if (searchTerm) {
      filtered = filtered.filter(medicine =>
        medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medicine.genericName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medicine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(medicine =>
        medicine.category === selectedCategory
      );
    }

    if (prescriptionFilter !== '') {
      const requiresPrescription = prescriptionFilter === 'true';
      filtered = filtered.filter(medicine =>
        medicine.prescriptionRequired === requiresPrescription
      );
    }

    setFilteredMedicines(filtered);
  }, [searchTerm, selectedCategory, prescriptionFilter, medicines]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setPrescriptionFilter('');
  };

  if (loading) {
    return (
      <div className="medicines-loading">
        <div className="spinner"></div>
        <p>Loading medicines...</p>
      </div>
    );
  }

  return (
    <div className="medicines-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Order Medicines Online</h1>
          <p className="page-subtitle">
            Get genuine medicines delivered to your doorstep with free home delivery
          </p>
        </div>

        {/* Search and Filters */}
        <div className="search-filters">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search medicines by name, generic name, or manufacturer..."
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

            <div className="filter-group">
              <select
                value={prescriptionFilter}
                onChange={(e) => setPrescriptionFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Medicines</option>
                <option value="false">Over the Counter</option>
                <option value="true">Prescription Required</option>
              </select>
            </div>

            {(searchTerm || selectedCategory || prescriptionFilter) && (
              <button onClick={clearFilters} className="clear-filters-btn">
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="results-info">
          <p>
            Showing {filteredMedicines.length} of {medicines.length} medicines
          </p>
        </div>

        {/* Medicines Grid */}
        <div className="medicines-grid">
          {filteredMedicines.length > 0 ? (
            filteredMedicines.map((medicine) => (
              <div key={medicine._id} className="medicine-card">
                <div className="medicine-image">
                  {medicine.images && medicine.images.length > 0 ? (
                    <img src={medicine.images[0]} alt={medicine.name} />
                  ) : (
                    <FaPills className="medicine-icon" />
                  )}
                  {medicine.prescriptionRequired && (
                    <div className="prescription-badge">
                      Prescription Required
                    </div>
                  )}
                </div>

                <div className="medicine-info">
                  <h3 className="medicine-name">{medicine.name}</h3>
                  <p className="medicine-generic">{medicine.genericName}</p>
                  <p className="medicine-manufacturer">{medicine.manufacturer}</p>
                  <p className="medicine-category">{medicine.category}</p>
                  
                  {medicine.description && (
                    <p className="medicine-description">
                      {medicine.description.length > 100 
                        ? `${medicine.description.substring(0, 100)}...` 
                        : medicine.description
                      }
                    </p>
                  )}

                  <div className="medicine-details">
                    <div className="dosage">
                      <span className="detail-label">Dosage:</span>
                      <span className="detail-value">{medicine.dosage}</span>
                    </div>
                    
                    {medicine.stock > 0 ? (
                      <div className="stock">
                        <span className="detail-label">Stock:</span>
                        <span className="detail-value in-stock">
                          {medicine.stock} available
                        </span>
                      </div>
                    ) : (
                      <div className="stock">
                        <span className="detail-value out-of-stock">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="medicine-rating">
                    <div className="stars">
                      {[...Array(5)].map((_, i) => (
                        <FaStar
                          key={i}
                          className={`star ${i < Math.floor(medicine.rating.average) ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                    <span className="rating-text">
                      {medicine.rating.average.toFixed(1)} ({medicine.rating.count} reviews)
                    </span>
                  </div>
                </div>

                <div className="medicine-pricing">
                  <div className="price-section">
                    {medicine.discount > 0 ? (
                      <>
                        <div className="original-price">${medicine.price}</div>
                        <div className="discounted-price">
                          ${(medicine.price - (medicine.price * medicine.discount / 100)).toFixed(2)}
                        </div>
                        <div className="discount-badge">
                          {medicine.discount}% OFF
                        </div>
                      </>
                    ) : (
                      <div className="current-price">${medicine.price}</div>
                    )}
                  </div>

                  <div className="medicine-actions">
                    <Link
                      to={`/medicines/${medicine._id}`}
                      className="btn btn-outline"
                    >
                      View Details
                    </Link>
                    <button
                      className="btn btn-primary"
                      disabled={medicine.stock === 0}
                    >
                      <FaShoppingCart className="btn-icon" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <FaPills className="no-results-icon" />
              <h3>No medicines found</h3>
              <p>Try adjusting your search criteria</p>
              <button onClick={clearFilters} className="btn btn-primary">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .medicines-page {
          padding: 2rem 0;
          min-height: 80vh;
        }

        .medicines-loading {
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

        .medicines-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }

        .medicine-card {
          background: var(--white);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          display: flex;
          flex-direction: column;
        }

        .medicine-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .medicine-image {
          position: relative;
          height: 200px;
          background: var(--light-gray);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
          overflow: hidden;
        }

        .medicine-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .medicine-icon {
          font-size: 3rem;
          color: var(--primary-color);
        }

        .prescription-badge {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          background: var(--warning);
          color: var(--white);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .medicine-info {
          flex: 1;
          margin-bottom: 1rem;
        }

        .medicine-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--dark-gray);
          margin-bottom: 0.25rem;
        }

        .medicine-generic {
          color: var(--primary-color);
          font-weight: 500;
          margin-bottom: 0.25rem;
        }

        .medicine-manufacturer {
          color: var(--gray);
          font-size: 0.9rem;
          margin-bottom: 0.25rem;
        }

        .medicine-category {
          color: var(--secondary-dark);
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .medicine-description {
          color: var(--gray);
          font-size: 0.9rem;
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .medicine-details {
          margin-bottom: 1rem;
        }

        .dosage,
        .stock {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.25rem;
        }

        .detail-label {
          color: var(--gray);
          font-size: 0.9rem;
        }

        .detail-value {
          font-weight: 500;
          color: var(--dark-gray);
        }

        .detail-value.in-stock {
          color: var(--success);
        }

        .detail-value.out-of-stock {
          color: var(--danger);
        }

        .medicine-rating {
          display: flex;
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
          font-size: 0.8rem;
        }

        .star.filled {
          color: var(--accent-color);
        }

        .rating-text {
          font-size: 0.8rem;
          color: var(--gray);
        }

        .medicine-pricing {
          border-top: 1px solid #e9ecef;
          padding-top: 1rem;
        }

        .price-section {
          margin-bottom: 1rem;
        }

        .original-price {
          text-decoration: line-through;
          color: var(--gray);
          font-size: 0.9rem;
        }

        .discounted-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary-color);
        }

        .current-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary-color);
        }

        .discount-badge {
          background: var(--danger);
          color: var(--white);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: 500;
          display: inline-block;
          margin-top: 0.25rem;
        }

        .medicine-actions {
          display: flex;
          gap: 0.75rem;
        }

        .medicine-actions .btn {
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
          .medicines-grid {
            grid-template-columns: 1fr;
          }

          .filters {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-group {
            justify-content: center;
          }

          .medicine-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Medicines;
