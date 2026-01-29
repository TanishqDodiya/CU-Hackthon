import React from 'react';
import DashboardHeader from './DashboardHeader';

const DeliveryAgentDashboard = ({ data }) => {
  if (!data) return null;

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'allowed': return 'status-allowed';
      case 'limited': return 'status-limited';
      case 'blocked': return 'status-disabled';
      default: return 'status-limited';
    }
  };

  const getPermissionLevel = (status) => {
    switch (status.toLowerCase()) {
      case 'allowed': return 'ALLOWED';
      case 'limited': return 'LIMITED';
      case 'blocked': return 'BLOCKED';
      default: return 'LIMITED';
    }
  };

  return (
    <div className="dashboard-container">
      <DashboardHeader 
        title="Delivery Partner Dashboard" 
        userRole="delivery-partner"
      />
      
      <div className="dashboard-content">
        <div className="delivery-cards-container">
          {/* Status Section */}
          <div className="card">
            <h3 className="card-title">COD Status</h3>
            <div className="status-info">
              <div className="info-row">
                <span className="info-label">Current Permission Level</span>
                <span className={`status-badge ${getStatusClass(data.codStatus)}`}>
                  {getPermissionLevel(data.codStatus)}
                </span>
              </div>
            </div>
          </div>

          {/* COD Limits */}
          <div className="card">
            <h3 className="card-title">COD Limits</h3>
            <div className="limits-info">
              <div className="info-row">
                <span className="info-label">Daily COD Limit</span>
                <span className="info-value">₹{data.dailyLimit.toLocaleString()}</span>
              </div>
              <div className="info-subtext">Maximum COD allowed per day</div>
            </div>
          </div>

          {/* Exposure Information */}
          <div className="card">
            <h3 className="card-title">Exposure Information</h3>
            <div className="exposure-info">
              <div className="info-row">
                <span className="info-label">Current Exposure</span>
                <span className="info-value">₹{data.currentExposure.toLocaleString()}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Pending Collections</span>
                <span className="info-value">₹{data.pendingCollections.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Explanation Section */}
          <div className="card">
            <h3 className="card-title">Explanation</h3>
            <div className="explanation-info">
              <div className="info-row">
                <span className="info-label">Why this status?</span>
                <span className="info-text">{data.reason}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Last Deposit Time</span>
                <span className="info-text">{data.lastDepositTime}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="footer-note">
          <p>This information is updated in real-time based on your performance metrics.</p>
        </div>
      </div>
    </div>
  );
};

export default DeliveryAgentDashboard;