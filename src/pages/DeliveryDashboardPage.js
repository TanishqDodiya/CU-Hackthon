import React, { useState, useEffect } from 'react';
import DeliveryAgentDashboard from '../components/DeliveryAgentDashboard';
import { mockApiService } from '../services/mockApi';

const DeliveryDashboardPage = () => {
  const [agentData, setAgentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgentData();
  }, []);

  const loadAgentData = async () => {
    setLoading(true);
    try {
      const data = await mockApiService.getAgentData();
      setAgentData(data);
    } catch (error) {
      console.error('Error loading agent data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-container">
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <h2>Loading your COD status...</h2>
          </div>
        </div>
      </div>
    );
  }

  return <DeliveryAgentDashboard data={agentData} />;
};

export default DeliveryDashboardPage;