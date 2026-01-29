import React, { useState, useEffect } from 'react';
import CompanyManagerDashboard from '../components/CompanyManagerDashboard';
import { mockApiService } from '../services/mockApi';

const CompanyDashboardPage = () => {
  const [companyData, setCompanyData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompanyData();
  }, []);

  const loadCompanyData = async () => {
    setLoading(true);
    try {
      const data = await mockApiService.getCompanyData();
      setCompanyData(data);
    } catch (error) {
      console.error('Error loading company data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulation = async (simulationType) => {
    setLoading(true);
    try {
      let updatedData;
      if (simulationType === 'lateDeposit') {
        updatedData = await mockApiService.simulateLateDeposit();
      } else if (simulationType === 'areaRisk') {
        updatedData = await mockApiService.simulateAreaRisk();
      }
      setCompanyData(updatedData);
    } catch (error) {
      console.error('Error running simulation:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !companyData) {
    return (
      <div className="dashboard-container">
        <div className="loading-container">
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <h2>Loading company dashboard...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <CompanyManagerDashboard 
      data={companyData} 
      onSimulate={handleSimulation}
      loading={loading}
    />
  );
};

export default CompanyDashboardPage;