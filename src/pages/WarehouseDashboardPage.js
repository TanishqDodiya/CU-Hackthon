import React, { useState, useEffect } from 'react';
import WarehouseManagerDashboard from '../components/WarehouseManagerDashboard';
import { mockApiService } from '../services/mockApi';

const WarehouseDashboardPage = () => {
  const [warehouseData, setWarehouseData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWarehouseData();
  }, []);

  const loadWarehouseData = async () => {
    setLoading(true);
    try {
      const data = await mockApiService.getWarehouseData();
      setWarehouseData(data);
    } catch (error) {
      console.error('Error loading warehouse data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-container">
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <h2>Loading warehouse dashboard...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <WarehouseManagerDashboard 
      data={warehouseData} 
      loading={loading}
    />
  );
};

export default WarehouseDashboardPage;