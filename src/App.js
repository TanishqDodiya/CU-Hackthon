import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import DeliveryDashboardPage from './pages/DeliveryDashboardPage';
import WarehouseDashboardPage from './pages/WarehouseDashboardPage';
import CompanyDashboardPage from './pages/CompanyDashboardPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          {/* Default route redirects to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Login route */}
          <Route path="/login" element={<LoginPage />} />
          
          {/* Protected delivery partner dashboard */}
          <Route 
            path="/delivery-dashboard" 
            element={
              <ProtectedRoute requiredRole="delivery-partner">
                <DeliveryDashboardPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Protected warehouse manager dashboard */}
          <Route 
            path="/warehouse-dashboard" 
            element={
              <ProtectedRoute requiredRole="warehouse-manager">
                <WarehouseDashboardPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Protected company manager dashboard */}
          <Route 
            path="/company-dashboard" 
            element={
              <ProtectedRoute requiredRole="company-manager">
                <CompanyDashboardPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch all route redirects to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;