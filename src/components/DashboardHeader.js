import React from 'react';
import { useNavigate } from 'react-router-dom';

const DashboardHeader = ({ title, userRole }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('userSession');
    navigate('/login');
  };

  const getUserInfo = () => {
    const userSession = localStorage.getItem('userSession');
    if (userSession) {
      const { userId } = JSON.parse(userSession);
      return userId;
    }
    return 'User';
  };

  const getRoleDisplay = () => {
    switch (userRole) {
      case 'delivery-partner': return 'Delivery Partner';
      case 'warehouse-manager': return 'Warehouse Manager';
      case 'company-manager': return 'Company Manager';
      default: return 'User';
    }
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h1>{title}</h1>
        <div className="user-info">
          <span className="user-name">{getUserInfo()}</span>
          <span className="user-role">({getRoleDisplay()})</span>
        </div>
      </div>
      <button onClick={handleLogout} className="logout-btn">
        Logout
      </button>
    </header>
  );
};

export default DashboardHeader;