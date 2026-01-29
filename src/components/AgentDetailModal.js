import React from 'react';

const AgentDetailModal = ({ agent, onClose }) => {
  if (!agent) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ color: '#2c3e50' }}>Agent Details - {agent.name}</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Risk Score</span>
          <span className="detail-value">{agent.riskScore}/100</span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Risk Trend</span>
          <span className={`detail-value trend ${
            agent.riskTrend === 'Increasing' ? 'trend-increasing' :
            agent.riskTrend === 'Decreasing' ? 'trend-decreasing' : 'trend-stable'
          }`}>
            {agent.riskTrend}
          </span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Current COD Limit</span>
          <span className="detail-value">₹{agent.currentLimit.toLocaleString()}</span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Decision Reason</span>
          <span className="detail-value">{agent.decisionReason}</span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Exposure Before Decision</span>
          <span className="detail-value">₹{agent.exposureBefore.toLocaleString()}</span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Exposure After Decision</span>
          <span className="detail-value">₹{agent.exposureAfter.toLocaleString()}</span>
        </div>
        
        <div className="detail-row">
          <span className="detail-label">Risk Reduction</span>
          <span className="detail-value" style={{ 
            color: agent.exposureBefore > agent.exposureAfter ? '#27ae60' : '#e74c3c' 
          }}>
            ₹{(agent.exposureBefore - agent.exposureAfter).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AgentDetailModal;