const { query } = require('../config/database');
const moment = require('moment-timezone');

class RiskEngine {
  constructor() {
    this.riskWeights = {
      pendingCash: 0.35,      // 35% weight
      depositDelay: 0.25,     // 25% weight
      mismatchCount: 0.20,    // 20% weight
      areaRisk: 0.20          // 20% weight
    };

    this.thresholds = {
      allowed: { min: 0, max: 50 },
      limited: { min: 51, max: 70 },
      highRisk: { min: 71, max: 85 },
      criticalRisk: { min: 86, max: 100 }
    };
  }

  async calculateRiskScore(agentId) {
    try {
      const factors = await this.getRiskFactors(agentId);
      const score = this.computeScore(factors);
      
      // Store risk score history
      await this.storeRiskScore(agentId, score, factors);
      
      return {
        riskScore: Math.round(score),
        factors: factors,
        explanation: this.explainScore(factors, score)
      };
    } catch (error) {
      console.error('Risk calculation error:', error);
      throw error;
    }
  }

  async getRiskFactors(agentId) {
    // Get pending cash amount
    const pendingResult = await query(`
      SELECT COALESCE(SUM(pending_amount), 0) as total_pending
      FROM cod_ledger 
      WHERE agent_id = $1 AND status != 'deposited'
    `, [agentId]);

    // Get average deposit delay
    const delayResult = await query(`
      SELECT 
        COALESCE(AVG(delay_hours), 0) as avg_delay,
        COUNT(*) as total_collections
      FROM cod_ledger 
      WHERE agent_id = $1 
        AND collection_timestamp >= CURRENT_TIMESTAMP - INTERVAL '30 days'
    `, [agentId]);

    // Get mismatch count (collections vs deposits)
    const mismatchResult = await query(`
      SELECT 
        COUNT(*) as mismatch_count
      FROM cod_ledger 
      WHERE agent_id = $1 
        AND ABS(cod_amount - deposited_amount) > 10
        AND collection_timestamp >= CURRENT_TIMESTAMP - INTERVAL '30 days'
    `, [agentId]);

    // Get area risk factor
    const areaResult = await query(`
      SELECT COALESCE(AVG(a.risk_factor), 1.0) as area_risk_factor
      FROM cod_ledger cl
      JOIN areas a ON cl.area_id = a.area_id
      WHERE cl.agent_id = $1
        AND cl.collection_timestamp >= CURRENT_TIMESTAMP - INTERVAL '7 days'
    `, [agentId]);

    return {
      pendingCash: parseFloat(pendingResult.rows[0].total_pending) || 0,
      avgDelayHours: parseFloat(delayResult.rows[0].avg_delay) || 0,
      totalCollections: parseInt(delayResult.rows[0].total_collections) || 0,
      mismatchCount: parseInt(mismatchResult.rows[0].mismatch_count) || 0,
      areaRiskFactor: parseFloat(areaResult.rows[0].area_risk_factor) || 1.0
    };
  }

  computeScore(factors) {
    // Normalize factors to 0-100 scale
    const pendingScore = Math.min((factors.pendingCash / 10000) * 100, 100);
    const delayScore = Math.min((factors.avgDelayHours / 72) * 100, 100); // 72 hours = max
    const mismatchScore = Math.min((factors.mismatchCount / 5) * 100, 100); // 5 mismatches = max
    const areaScore = Math.min(((factors.areaRiskFactor - 1) / 2) * 100, 100); // risk factor 1-3

    // Calculate weighted score
    const weightedScore = 
      (pendingScore * this.riskWeights.pendingCash) +
      (delayScore * this.riskWeights.depositDelay) +
      (mismatchScore * this.riskWeights.mismatchCount) +
      (areaScore * this.riskWeights.areaRisk);

    return Math.min(Math.max(weightedScore, 0), 100);
  }

  explainScore(factors, score) {
    const explanations = [];

    if (factors.pendingCash > 5000) {
      explanations.push(`High pending cash: ₹${factors.pendingCash.toLocaleString()}`);
    }

    if (factors.avgDelayHours > 24) {
      explanations.push(`Average deposit delay: ${Math.round(factors.avgDelayHours)} hours`);
    }

    if (factors.mismatchCount > 0) {
      explanations.push(`${factors.mismatchCount} collection mismatches in last 30 days`);
    }

    if (factors.areaRiskFactor > 1.5) {
      explanations.push(`Operating in high-risk areas (factor: ${factors.areaRiskFactor.toFixed(1)})`);
    }

    if (explanations.length === 0) {
      explanations.push('Good performance across all metrics');
    }

    return explanations.join('; ');
  }

  async storeRiskScore(agentId, score, factors) {
    await query(`
      INSERT INTO risk_scores (agent_id, risk_score, risk_factors)
      VALUES ($1, $2, $3)
    `, [agentId, Math.round(score), JSON.stringify(factors)]);
  }

  getStatusFromScore(score) {
    if (score <= this.thresholds.allowed.max) return 'Allowed';
    if (score <= this.thresholds.limited.max) return 'Limited';
    if (score <= this.thresholds.highRisk.max) return 'High Risk';
    return 'Critical Risk';
  }

  getCodLimitFromScore(score, baseLimit = 5000) {
    if (score <= this.thresholds.allowed.max) return baseLimit;
    if (score <= this.thresholds.limited.max) return Math.round(baseLimit * 0.6); // 60%
    if (score <= this.thresholds.highRisk.max) return Math.round(baseLimit * 0.3); // 30%
    return Math.round(baseLimit * 0.1); // 10% for critical risk
  }

  async calculateRiskTrend(agentId) {
    const result = await query(`
      SELECT risk_score, calculated_at
      FROM risk_scores
      WHERE agent_id = $1
      ORDER BY calculated_at DESC
      LIMIT 5
    `, [agentId]);

    if (result.rows.length < 2) return 'Stable';

    const scores = result.rows.map(row => row.risk_score);
    const recent = scores.slice(0, 2);
    const older = scores.slice(2);

    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;

    const difference = recentAvg - olderAvg;

    if (difference > 5) return 'Increasing';
    if (difference < -5) return 'Decreasing';
    return 'Stable';
  }

  async updateAgentStatus(agentId) {
    try {
      const riskData = await this.calculateRiskScore(agentId);
      const trend = await this.calculateRiskTrend(agentId);
      const status = this.getStatusFromScore(riskData.riskScore);
      const codLimit = this.getCodLimitFromScore(riskData.riskScore);

      // Get current exposure and pending collections
      const exposureResult = await query(`
        SELECT 
          COALESCE(SUM(CASE WHEN status != 'deposited' THEN cod_amount ELSE 0 END), 0) as current_exposure,
          COALESCE(SUM(pending_amount), 0) as pending_collections
        FROM cod_ledger 
        WHERE agent_id = $1
      `, [agentId]);

      const { current_exposure, pending_collections } = exposureResult.rows[0];

      // Get last deposit time
      const lastDepositResult = await query(`
        SELECT MAX(warehouse_deposit_timestamp) as last_deposit
        FROM cod_ledger 
        WHERE agent_id = $1 AND warehouse_deposit_timestamp IS NOT NULL
      `, [agentId]);

      const lastDepositTime = lastDepositResult.rows[0].last_deposit;

      // Get current status for audit
      const currentStatusResult = await query(`
        SELECT cod_status, daily_cod_limit FROM agent_status WHERE agent_id = $1
      `, [agentId]);

      const currentStatus = currentStatusResult.rows[0];

      // Update agent status
      await query(`
        INSERT INTO agent_status (
          agent_id, current_risk_score, risk_trend, cod_status, 
          daily_cod_limit, current_exposure, pending_collections,
          last_deposit_time, status_reason, last_calculated
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
        ON CONFLICT (agent_id) DO UPDATE SET
          current_risk_score = $2,
          risk_trend = $3,
          cod_status = $4,
          daily_cod_limit = $5,
          current_exposure = $6,
          pending_collections = $7,
          last_deposit_time = $8,
          status_reason = $9,
          last_calculated = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      `, [
        agentId, 
        riskData.riskScore, 
        trend, 
        status, 
        codLimit,
        parseFloat(current_exposure),
        parseFloat(pending_collections),
        lastDepositTime,
        riskData.explanation
      ]);

      // Log status change if different
      if (currentStatus && (currentStatus.cod_status !== status || currentStatus.daily_cod_limit !== codLimit)) {
        await query(`
          INSERT INTO decision_audit (
            agent_id, previous_status, new_status, previous_limit, new_limit,
            risk_score, reason, triggered_by
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [
          agentId,
          currentStatus.cod_status,
          status,
          currentStatus.daily_cod_limit,
          codLimit,
          riskData.riskScore,
          riskData.explanation,
          'risk_engine'
        ]);
      }

      return {
        riskScore: riskData.riskScore,
        riskTrend: trend,
        codStatus: status,
        dailyCodLimit: codLimit,
        currentExposure: parseFloat(current_exposure),
        pendingCollections: parseFloat(pending_collections),
        lastDepositTime: lastDepositTime,
        statusReason: riskData.explanation
      };

    } catch (error) {
      console.error('Error updating agent status:', error);
      throw error;
    }
  }
}

module.exports = new RiskEngine();