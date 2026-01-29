import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole }) => {
  const userSession = localStorage.getItem('userSession');
  
  if (!userSession) {
    return <Navigate to="/login" replace />;
  }

  const { role } = JSON.parse(userSession);
  
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;