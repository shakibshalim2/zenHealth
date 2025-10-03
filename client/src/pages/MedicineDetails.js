import React from 'react';
import { useParams } from 'react-router-dom';

const MedicineDetails = () => {
  const { id } = useParams();
  
  return (
    <div className="medicine-details-page">
      <div className="container">
        <h1>Medicine Details - {id}</h1>
        <p>This page will show detailed medicine information and ordering options.</p>
      </div>
    </div>
  );
};

export default MedicineDetails;
