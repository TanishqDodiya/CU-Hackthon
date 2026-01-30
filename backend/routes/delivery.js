const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const timeService = require('../services/timeService');
const riskEngine = require('../services/riskEngine');

const router = express.Router();

// Get delivery partner dashboard data
router.get('/dashboard', 
  authenticateToken, 
  authorizeRoles('delivery-partner'), 
  async (req, res) => {
    try {
      const agentId = req.user.user_id;

      // Get or create agent status
      let statusResult = await query(
        'SELECT * FROM agent_status WHERE agent_id = $1',
        [agentId]
      );

      if (statusResult.rows.length === 0) {
        // Create initial status for new agent
        await riskEngine.updateAgentStatus(agentId);
        statusResult = await query(
          'SELECT * FROM agent_status WHERE agent_id = $1',
          [agentId]
        );
      }

      const status = statusResult.rows[0];

      // Format the response according to requirements
      const dashboardData = {
        codStatus: status.cod_status,
        dailyLimit: parseFloat(status.daily_cod_limit),
        currentExposure: parseFloat(status.current_exposure),
        pendingCollections: parseFloat(status.pending_collections),
        reason: status.status_reason || 'Status calculated based on recent performance',
        lastDepositTime: timeService.formatDisplayTime(status.last_deposit_time) || 'No deposits recorded'
      };

      res.json({
        success: true,
        data: dashboardData
      });

    } catch (error) {
      console.error('Delivery dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard data'
      });
    }
  }
);

// Get delivery partner's collection history
router.get('/collections', 
  authenticateToken, 
  authorizeRoles('delivery-partner'), 
  async (req, res) => {
    try {
      const agentId = req.user.user_id;
      const { limit = 20, offset = 0, days = 30 } = req.query;

      const timeRanges = timeService.getTimeRanges();
      const startDate = days === '7' ? timeRanges.last7Days : timeRanges.last30Days;

      const collectionsResult = await query(`
        SELECT 
          cl.ledger_id,
          cl.order_id,
          cl.cod_amount,
          cl.collection_timestamp,
          cl.warehouse_deposit_timestamp,
          cl.deposited_amount,
          cl.pending_amount,
          cl.delay_hours,
          cl.status,
          a.area_name,
          a.pincode
        FROM cod_ledger cl
        LEFT JOIN areas a ON cl.area_id = a.area_id
        WHERE cl.agent_id = $1 
          AND cl.collection_timestamp >= $2
        ORDER BY cl.collection_timestamp DESC
        LIMIT $3 OFFSET $4
      `, [agentId, startDate, limit, offset]);

      const collections = collectionsResult.rows.map(row => ({
        ledgerId: row.ledger_id,
        orderId: row.order_id,
        codAmount: parseFloat(row.cod_amount),
        collectionTime: timeService.formatDisplayTime(row.collection_timestamp),
        depositTime: timeService.formatDisplayTime(row.warehouse_deposit_timestamp),
        depositedAmount: parseFloat(row.deposited_amount),
        pendingAmount: parseFloat(row.pending_amount),
        delayHours: Math.round(row.delay_hours || 0),
        status: row.status,
        area: {
          name: row.area_name,
          pincode: row.pincode
        }
      }));

      // Get summary stats
      const summaryResult = await query(`
        SELECT 
          COUNT(*) as total_collections,
          COALESCE(SUM(cod_amount), 0) as total_collected,
          COALESCE(SUM(deposited_amount), 0) as total_deposited,
          COALESCE(SUM(pending_amount), 0) as total_pending,
          COALESCE(AVG(delay_hours), 0) as avg_delay_hours
        FROM cod_ledger
        WHERE agent_id = $1 AND collection_timestamp >= $2
      `, [agentId, startDate]);

      const summary = summaryResult.rows[0];

      res.json({
        success: true,
        data: {
          collections,
          summary: {
            totalCollections: parseInt(summary.total_collections),
            totalCollected: parseFloat(summary.total_collected),
            totalDeposited: parseFloat(summary.total_deposited),
            totalPending: parseFloat(summary.total_pending),
            avgDelayHours: Math.round(summary.avg_delay_hours || 0)
          },
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: parseInt(summary.total_collections)
          }
        }
      });

    } catch (error) {
      console.error('Collections history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch collections history'
      });
    }
  }
);

// Get delivery partner's current status details
router.get('/status', 
  authenticateToken, 
  authorizeRoles('delivery-partner'), 
  async (req, res) => {
    try {
      const agentId = req.user.user_id;

      // Update status first
      const updatedStatus = await riskEngine.updateAgentStatus(agentId);

      res.json({
        success: true,
        data: {
          riskScore: updatedStatus.riskScore,
          codStatus: updatedStatus.codStatus,
          dailyCodLimit: updatedStatus.dailyCodLimit,
          currentExposure: updatedStatus.currentExposure,
          pendingCollections: updatedStatus.pendingCollections,
          lastDepositTime: timeService.formatDisplayTime(updatedStatus.lastDepositTime),
          statusReason: updatedStatus.statusReason,
          lastCalculated: timeService.formatDisplayTime(new Date())
        }
      });

    } catch (error) {
      console.error('Status details error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch status details'
      });
    }
  }
);

module.exports = router;