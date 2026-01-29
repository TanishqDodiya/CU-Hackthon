import React, { useState } from 'react';
import AgentDetailModal from './AgentDetailModal';
import DashboardHeader from './DashboardHeader';

const CompanyManagerDashboard = ({ data, onSimulate, loading }) => {
  const [selectedAgent, setSelectedAgent] = useState(null);

  if (!data) return null;

  const getRiskClass = (riskScore) => {
    if (riskScore >= 70) return 'risk-high';
    if (riskScore >= 40) return 'risk-medium';
    return 'risk-low';
  };

  const getTrendIcon = (trend) => {
    switch (trend.toLowerCase()) {
      case 'increasing': return '↗️';
      case 'decreasing': return '↘️';
      default: return '→';
    }
  };

  const getTrendClass = (trend) => {
    switch (trend.toLowerCase()) {
      case 'increasing': return 'trend-increasing';
      case 'decreasing': return 'trend-decreasing';
      default: return 'trend-stable';
    }
  };

  const getAreaRiskClass = (riskLevel) => {
    switch (riskLevel.toLowerCase()) {
      case 'high': return 'risk-high';
      case 'medium': return 'risk-medium';
      case 'low': return 'risk-low';
      default: return 'risk-low';
    }
  };

  return (
    <div className="dashboard-container">
      <DashboardHeader 
        title="Company Manager Dashboard" 
        userRole="company-manager"
      />
      
      <div className="dashboard-content">
        {/* System Metrics Cards */}
        <div className="summary-cards">
          <div className="summary-card">
            <h3>Total COD Exposure</h3>
            <div className="value">₹{data.summary.totalExposure.toLocaleString()}</div>
          </div>
          <div className="summary-card">
            <h3>High-Risk Agents</h3>
            <div className="value">{data.summary.highRiskAgents}</div>
          </div>
          <div className="summary-card">
            <h3>Total Pending Cash</h3>
            <div className="value">₹{data.summary.totalPendingCash.toLocaleString()}</div>
          </div>
          <div className="summary-card">
            <h3>Areas Under Restriction</h3>
            <div className="value">{data.summary.restrictedAreas}</div>
          </div>
        </div>

        {/* Simulation Controls */}
        <div className="card">
          <h3 style={{ color: '#2c3e50', fontSize: '18px', marginBottom: '20px' }}>
            Simulation Controls
          </h3>
          <div className="simulation-controls">
            <button 
              className="simulate-btn"
              onClick={() => onSimulate('lateDeposit')}
              disabled={loading}
            >
              {loading ? 'Simulating...' : 'Simulate Late Deposit'}
            </button>
            <button 
              className="simulate-btn simulate-btn-secondary"
              onClick={() => onSimulate('areaRisk')}
              disabled={loading}
            >
              {loading ? 'Simulating...' : 'Simulate Increased Area Risk'}
            </button>
          </div>
        </div>

        {/* Agent Risk Overview Table */}
        <div className="card">
          <h3 style={{ color: '#2c3e50', fontSize: '18px', marginBottom: '20px' }}>
            Agent Risk Overview
          </h3>
          
          <table className="table">
            <thead>
              <tr>
                <th>Agent ID / Name</th>
                <th>Risk Score</th>
                <th>Risk Trend</th>
                <th>COD Status</th>
                <th>Exposure Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.agents.map((agent) => (
                <tr 
                  key={agent.id}
                  className={getRiskClass(agent.riskScore)}
                  onClick={() => setSelectedAgent(agent)}
                >
                  <td style={{ fontWeight: '600' }}>{agent.name}</td>
                  <td>
                    <span style={{ fontWeight: '600' }}>{agent.riskScore}</span>
                    <span style={{ color: '#7f8c8d', fontSize: '12px' }}>/100</span>
                  </td>
                  <td>
                    <span className={`trend ${getTrendClass(agent.riskTrend)}`}>
                      {getTrendIcon(agent.riskTrend)} {agent.riskTrend}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${
                      agent.codStatus === 'Allowed' ? 'status-allowed' :
                      agent.codStatus === 'Limited' ? 'status-limited' : 'status-disabled'
                    }`}>
                      {agent.codStatus}
                    </span>
                  </td>
                  <td style={{ fontWeight: '600' }}>₹{agent.exposureAmount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Area / Pincode Risk View */}
        <div className="card">
          <h3 style={{ color: '#2c3e50', fontSize: '18px', marginBottom: '20px' }}>
            Area / Pincode Risk View
          </h3>
          <table className="table">
            <thead>
              <tr>
                <th>Pincode</th>
                <th>Area Name</th>
                <th>Risk Level</th>
                <th>COD Policy Applied</th>
              </tr>
            </thead>
            <tbody>
              {data.areas.map((area) => (
                <tr key={area.pincode} className={getAreaRiskClass(area.riskLevel)}>
                  <td style={{ fontWeight: '600' }}>{area.pincode}</td>
                  <td>{area.name}</td>
                  <td>
                    <span className={`trend ${
                      area.riskLevel === 'High' ? 'trend-increasing' :
                      area.riskLevel === 'Medium' ? 'trend-stable' : 'trend-decreasing'
                    }`}>
                      {area.riskLevel}
                    </span>
                  </td>
                  <td>{area.codPolicy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Agent Detail Modal */}
        {selectedAgent && (
          <AgentDetailModal 
            agent={selectedAgent}
            onClose={() => setSelectedAgent(null)}
          />
        )}
      </div>
    </div>
  );
};

export default CompanyManagerDashboard;