import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [userId, setUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('delivery-partner');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    
    if (!userId.trim()) {
      alert('Please enter a User ID');
      return;
    }

    // Store user info in localStorage for session management
    localStorage.setItem('userSession', JSON.stringify({
      userId: userId.trim(),
      role: selectedRole,
      loginTime: new Date().toISOString()
    }));

    // Navigate based on role
    if (selectedRole === 'delivery-partner') {
      navigate('/delivery-dashboard');
    } else if (selectedRole === 'warehouse-manager') {
      navigate('/warehouse-dashboard');
    } else {
      navigate('/company-dashboard');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>COD Risk Decision Engine</h1>
          <p>Please login to access your dashboard</p>
        </div>
        
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="userId">User ID / Email</label>
            <input
              type="text"
              id="userId"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter your User ID or Email"
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Select Your Role</label>
            <select
              id="role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="form-select"
            >
              <option value="delivery-partner">Delivery Partner</option>
              <option value="warehouse-manager">Warehouse Manager</option>
              <option value="company-manager">Company Manager</option>
            </select>
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>

        <div className="demo-info">
          <p><strong>Demo Credentials:</strong></p>
          <p>• Delivery Partner: Use any User ID</p>
          <p>• Warehouse Manager: Use any User ID</p>
          <p>• Company Manager: Use any User ID</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;