const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');
const timeService = require('../services/timeService');
const riskEngine = require('../services/riskEngine');

const router = express.Router();

// Get warehouse manager dashboard data
router.get('/dashboard', 
  authenticateToken, 
  authorizeRoles('warehouse-manager'), 
  async (req, res) => {
    try {
      // Get summary metrics
      const summaryResult = await query(`
        SELECT 
          COALESCE(SUM(CASE WHEN cl.status != 'deposited' THEN cl.pending_amount ELSE 0 END), 0) as pending_cash,
          COUNT(DISTINCT cl.agent_id) as total_agents,
          COUNT(DISTINCT CASE WHEN ast.cod_status IN ('Allowed', 'Limited') THEN cl.agent_id END) as active_cod_agents
        FROM cod_ledger cl
        LEFT JOIN agent_status ast ON cl.agent_id = ast.agent_id
        WHERE cl.collection_timestamp >= CURRENT_TIMESTAMP - INTERVAL '30 days'
      `);

      // Get agents overview (without risk scores/trends as per requirements)
      const agentsResult = await query(`
        SELECT 
          u.user_id,
          u.name,
          ast.cod_status,
          COALESCE(SUM(CASE WHEN cl.status != 'deposited' THEN cl.cod_amount ELSE 0 END), 0) as exposure_amount,
          COALESCE(SUM(cl.deposited_amount), 0) as amount_deposited,
          MAX(cl.warehouse_deposit_timestamp) as last_deposit,
          ast.daily_cod_limit
        FROM users u
        LEFT JOIN agent_status ast ON u.user_id = ast.agent_id
        LEFT JOIN cod_ledger cl ON u.user_id = cl.agent_id
        WHERE u.role = 'delivery-partner' AND u.status = 'active'
        GROUP BY u.user_id, u.name, ast.cod_status, ast.daily_cod_limit
        ORDER BY u.name
      `);

      // Get recent deposit activity
      const recentDepositsResult = await query(`
        SELECT 
          u.name as agent_name,
          cl.deposited_amount as amount,
          cl.warehouse_deposit_timestamp as deposit_time
        FROM cod_ledger cl
        JOIN users u ON cl.agent_id = u.user_id
        WHERE cl.warehouse_deposit_timestamp IS NOT NULL
          AND cl.warehouse_deposit_timestamp >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
        ORDER BY cl.warehouse_deposit_timestamp DESC
        LIMIT 10
      `);

      // Get enforcement status counts
      const enforcementResult = await query(`
        SELECT 
          cod_status,
          COUNT(*) as count
        FROM agent_status ast
        JOIN users u ON ast.agent_id = u.user_id
        WHERE u.role = 'delivery-partner' AND u.status = 'active'
        GROUP BY cod_status
      `);

      const summary = summaryResult.rows[0];
      const agents = agentsResult.rows.map(row => ({
        id: row.user_id,
        name: row.name,
        codStatus: row.cod_status || 'Allowed',
        exposureAmount: parseFloat(row.exposure_amount),
        amountDeposited: parseFloat(row.amount_deposited),
        lastDeposit: timeService.formatDisplayTime(row.last_deposit) || 'No deposits',
        dailyLimit: parseFloat(row.daily_cod_limit) || 5000
      }));

      const recentDeposits = recentDepositsResult.rows.map(row => ({
        agentName: row.agent_name,
        amount: parseFloat(row.amount),
        time: timeService.formatDisplayTime(row.deposit_time)
      }));

      // Process enforcement counts
      const enforcementCounts = {
        allowedAgents: 0,
        limitedAgents: 0,
        blockedAgents: 0
      };

      enforcementResult.rows.forEach(row => {
        switch (row.cod_status) {
          case 'Allowed':
            enforcementCounts.allowedAgents = parseInt(row.count);
            break;
          case 'Limited':
            enforcementCounts.limitedAgents = parseInt(row.count);
            break;
          case 'High Risk':
          case 'Critical Risk':
            enforcementCounts.blockedAgents += parseInt(row.count);
            break;
        }
      });

      res.json({
        success: true,
        data: {
          summary: {
            pendingCash: parseFloat(summary.pending_cash),
            activeCodAgents: parseInt(summary.active_cod_agents)
          },
          agents,
          recentDeposits,
          enforcement: enforcementCounts
        }
      });

    } catch (error) {
      console.error('Warehouse dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch warehouse dashboard data'
      });
    }
  }
);

// Record warehouse deposit
router.post('/deposit', 
  authenticateToken, 
  authorizeRoles('warehouse-manager'), 
  validate(schemas.warehouseDeposit),
  async (req, res) => {
    try {
      const { ledger_id, deposited_amount, deposit_timestamp } = req.body;

      // Validate and parse timestamp
      const depositTime = timeService.parseISOTimestamp(deposit_timestamp);

      // Get the ledger entry
      const ledgerResult = await query(
        'SELECT * FROM cod_ledger WHERE ledger_id = $1',
        [ledger_id]
      );

      if (ledgerResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Ledger entry not found'
        });
      }

      const ledgerEntry = ledgerResult.rows[0];

      // Update the ledger with deposit information
      await query(`
        UPDATE cod_ledger 
        SET 
          warehouse_deposit_timestamp = $1,
          deposited_amount = $2,
          status = CASE 
            WHEN $2 >= cod_amount THEN 'deposited'
            WHEN $2 > 0 THEN 'partial'
            ELSE status
          END,
          updated_at = CURRENT_TIMESTAMP
        WHERE ledger_id = $3
      `, [depositTime, deposited_amount, ledger_id]);

      // Update agent status after deposit
      await riskEngine.updateAgentStatus(ledgerEntry.agent_id);

      res.json({
        success: true,
        message: 'Deposit recorded successfully',
        data: {
          ledgerId: ledger_id,
          depositedAmount: deposited_amount,
          depositTime: timeService.formatDisplayTime(depositTime)
        }
      });

    } catch (error) {
      console.error('Deposit recording error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to record deposit'
      });
    }
  }
);

// Get pending collections for warehouse
router.get('/pending', 
  authenticateToken, 
  authorizeRoles('warehouse-manager'), 
  async (req, res) => {
    try {
      const { limit = 50, offset = 0 } = req.query;

      const pendingResult = await query(`
        SELECT 
          cl.ledger_id,
          cl.order_id,
          u.name as agent_name,
          cl.cod_amount,
          cl.collection_timestamp,
          cl.deposited_amount,
          cl.pending_amount,
          cl.delay_hours,
          a.area_name,
          a.pincode
        FROM cod_ledger cl
        JOIN users u ON cl.agent_id = u.user_id
        LEFT JOIN areas a ON cl.area_id = a.area_id
        WHERE cl.status != 'deposited' AND cl.pending_amount > 0
        ORDER BY cl.collection_timestamp ASC
        LIMIT $1 OFFSET $2
      `, [limit, offset]);

      const pendingCollections = pendingResult.rows.map(row => ({
        ledgerId: row.ledger_id,
        orderId: row.order_id,
        agentName: row.agent_name,
        codAmount: parseFloat(row.cod_amount),
        collectionTime: timeService.formatDisplayTime(row.collection_timestamp),
        depositedAmount: parseFloat(row.deposited_amount),
        pendingAmount: parseFloat(row.pending_amount),
        delayHours: Math.round(row.delay_hours || 0),
        area: {
          name: row.area_name,
          pincode: row.pincode
        }
      }));

      // Get total count
      const countResult = await query(`
        SELECT COUNT(*) as total
        FROM cod_ledger
        WHERE status != 'deposited' AND pending_amount > 0
      `);

      res.json({
        success: true,
        data: {
          pendingCollections,
          pagination: {
            limit: parseInt(limit),
            offset: parseInt(offset),
            total: parseInt(countResult.rows[0].total)
          }
        }
      });

    } catch (error) {
      console.error('Pending collections error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch pending collections'
      });
    }
  }
);

// Get agent details for warehouse manager
router.get('/agent/:agentId', 
  authenticateToken, 
  authorizeRoles('warehouse-manager'), 
  async (req, res) => {
    try {
      const { agentId } = req.params;

      // Get agent basic info and status
      const agentResult = await query(`
        SELECT 
          u.user_id,
          u.name,
          u.email,
          u.assigned_area,
          ast.cod_status,
          ast.daily_cod_limit,
          ast.current_exposure,
          ast.pending_collections,
          ast.last_deposit_time
        FROM users u
        LEFT JOIN agent_status ast ON u.user_id = ast.agent_id
        WHERE u.user_id = $1 AND u.role = 'delivery-partner'
      `, [agentId]);

      if (agentResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Agent not found'
        });
      }

      const agent = agentResult.rows[0];

      // Get recent collections
      const collectionsResult = await query(`
        SELECT 
          order_id,
          cod_amount,
          collection_timestamp,
          warehouse_deposit_timestamp,
          deposited_amount,
          pending_amount,
          delay_hours,
          status
        FROM cod_ledger
        WHERE agent_id = $1
        ORDER BY collection_timestamp DESC
        LIMIT 10
      `, [agentId]);

      const recentCollections = collectionsResult.rows.map(row => ({
        orderId: row.order_id,
        codAmount: parseFloat(row.cod_amount),
        collectionTime: timeService.formatDisplayTime(row.collection_timestamp),
        depositTime: timeService.formatDisplayTime(row.warehouse_deposit_timestamp),
        depositedAmount: parseFloat(row.deposited_amount),
        pendingAmount: parseFloat(row.pending_amount),
        delayHours: Math.round(row.delay_hours || 0),
        status: row.status
      }));

      res.json({
        success: true,
        data: {
          agent: {
            id: agent.user_id,
            name: agent.name,
            email: agent.email,
            assignedArea: agent.assigned_area,
            codStatus: agent.cod_status || 'Allowed',
            dailyLimit: parseFloat(agent.daily_cod_limit) || 5000,
            currentExposure: parseFloat(agent.current_exposure) || 0,
            pendingCollections: parseFloat(agent.pending_collections) || 0,
            lastDepositTime: timeService.formatDisplayTime(agent.last_deposit_time)
          },
          recentCollections
        }
      });

    } catch (error) {
      console.error('Agent details error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch agent details'
      });
    }
  }
);

module.exports = router;