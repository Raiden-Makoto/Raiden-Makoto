import React from 'react'
import './Maintenance.css'

function Maintenance() {
  return (
    <div className="maintenance-container">
      <div className="maintenance-content">
        <div className="maintenance-icon">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        </div>
        <h1>Website Under Maintenance</h1>
        <p>We're currently performing some updates to improve your experience.</p>
        <p className="maintenance-subtitle">Please check back soon!</p>
      </div>
    </div>
  )
}

export default Maintenance

