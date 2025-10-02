import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/NotFound.css'; 

const NotFound = () => {
  return (
    <div className="not-found-page">
      <div className="card not-found-card">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>Sorry, the page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-back-home">Back to Home</Link>
      </div>
    </div>
  );
};

export default NotFound;
