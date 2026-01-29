import React, { useState } from 'react';
import DashboardHeader from './DashboardHeader';

const WarehouseManagerDashboard = ({ data, loading }) => {
  const [selectedAgent, setSelectedAgent] = useState(null);

  if (!data) return null;

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case 'allowed': return 'status-allowed';
      case 'limited': return 'status-limited';
      case 'blocked': return 'status-disabled';
      default: return 'status-limited';
    }
  };

  return (
    <div className="dashboard-container">
      <DashboardHeader 
        title="Warehouse Manager Dashboard" 
        userRole="warehouse-manager"
      />
      
      <div className="dashboard-content">
        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="summary-card">
            <h3>Pending Cash Across Agents</h3>
            <div className="value">₹{data.summary.pendingCash.toLocaleString()}</div>
          </div>
          <div className="summary-card">
            <h3>Total Agents</h3>
            <div className="value">{data.agents.length}</div>
          </div>
          <div className="summary-card">
            <h3>Active COD Agents</h3>
            <div className="value">{data.summary.activeCodAgents}</div>
          </div>
        </div>

        {/* Agent Overview Table */}
        <div className="card">
          <h3 style={{ color: '#2c3e50', fontSize: '18px', marginBottom: '20px' }}>
            Agent Overview
          </h3>
          
          <table className="table">
            <thead>
              <tr>
                <th>Agent ID / Name</th>
                <th>COD Status</th>
                <th>Exposure Amount</th>
                <th>Amount Deposited by Agent</th>
              </tr>
            </thead>
            <tbody>
              {data.agents.map((agent) => (
                <tr 
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ fontWeight: '600' }}>{agent.name}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(agent.codStatus)}`}>
                      {agent.codStatus.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ fontWeight: '600' }}>₹{agent.exposureAmount.toLocaleString()}</td>
                  <td style={{ fontWeight: '600', color: '#27ae60' }}>
                    ₹{agent.amountDeposited.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Deposit Activity */}
        <div className="card">
          <h3 style={{ color: '#2c3e50', fontSize: '18px', marginBottom: '20px' }}>
            Recent Deposit Activity
          </h3>
          <div className="deposit-activity">
            {data.recentDeposits.map((deposit, index) => (
              <div key={index} className="deposit-item">
                <div className="deposit-info">
                  <span className="agent-name">{deposit.agentName}</span>
                  <span className="deposit-amount">₹{deposit.amount.toLocaleString()}</span>
                </div>
                <div className="deposit-time">{deposit.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* COD Enforcement Status */}
        <div className="card">
          <h3 style={{ color: '#2c3e50', fontSize: '18px', marginBottom: '20px' }}>
            COD Enforcement Status
          </h3>
          <div className="enforcement-grid">
            <div className="enforcement-item">
              <div className="enforcement-label">Agents with COD Allowed</div>
              <div className="enforcement-value">{data.enforcement.allowedAgents}</div>
            </div>
            <div className="enforcement-item">
              <div className="enforcement-label">Agents with COD Limited</div>
              <div className="enforcement-value">{data.enforcement.limitedAgents}</div>
            </div>
            <div className="enforcement-item">
              <div className="enforcement-label">Agents with COD Blocked</div>
              <div className="enforcement-value">{data.enforcement.blockedAgents}</div>
            </div>
          </div>
        </div>

        {/* Agent Detail Modal */}
        {selectedAgent && (
          <div className="modal" onClick={() => setSelectedAgent(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ color: '#2c3e50' }}>Agent Details - {selectedAgent.name}</h3>
                <button className="close-btn" onClick={() => setSelectedAgent(null)}>×</button>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Agent ID</span>
                <span className="detail-value">{selectedAgent.id}</span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">COD Status</span>
                <span className={`detail-value status-badge ${getStatusClass(selectedAgent.codStatus)}`}>
                  {selectedAgent.codStatus.toUpperCase()}
                </span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Current Exposure</span>
                <span className="detail-value">₹{selectedAgent.exposureAmount.toLocaleString()}</span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Amount Deposited</span>
                <span className="detail-value">₹{selectedAgent.amountDeposited.toLocaleString()}</span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Last Deposit</span>
                <span className="detail-value">{selectedAgent.lastDeposit}</span>
              </div>
              
              <div className="detail-row">
                <span className="detail-label">Daily COD Limit</span>
                <span className="detail-value">₹{selectedAgent.dailyLimit.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WarehouseManagerDashboard;