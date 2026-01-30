const { query } = require('../config/database');

const createTables = async () => {
  try {
    console.log('🔄 Starting database migration...');

    // Users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('delivery-partner', 'warehouse-manager', 'company-manager')),
        assigned_area VARCHAR(100),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Areas table
    await query(`
      CREATE TABLE IF NOT EXISTS areas (
        area_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        pincode VARCHAR(10) NOT NULL UNIQUE,
        area_name VARCHAR(255) NOT NULL,
        risk_level VARCHAR(20) DEFAULT 'Low' CHECK (risk_level IN ('Low', 'Medium', 'High')),
        risk_factor DECIMAL(3,2) DEFAULT 1.0,
        cod_policy VARCHAR(50) DEFAULT 'Standard COD',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // COD Ledger table
    await query(`
      CREATE TABLE IF NOT EXISTS cod_ledger (
        ledger_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id VARCHAR(100) NOT NULL,
        agent_id UUID NOT NULL REFERENCES users(user_id),
        cod_amount DECIMAL(10,2) NOT NULL,
        collection_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
        warehouse_deposit_timestamp TIMESTAMP WITH TIME ZONE,
        deposited_amount DECIMAL(10,2) DEFAULT 0,
        pending_amount DECIMAL(10,2) GENERATED ALWAYS AS (cod_amount - deposited_amount) STORED,
        delay_hours INTEGER GENERATED ALWAYS AS (
          CASE 
            WHEN warehouse_deposit_timestamp IS NULL THEN 
              EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - collection_timestamp)) / 3600
            ELSE 
              EXTRACT(EPOCH FROM (warehouse_deposit_timestamp - collection_timestamp)) / 3600
          END
        ) STORED,
        area_id UUID REFERENCES areas(area_id),
        status VARCHAR(20) DEFAULT 'collected' CHECK (status IN ('collected', 'deposited', 'partial')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Risk Scores table
    await query(`
      CREATE TABLE IF NOT EXISTS risk_scores (
        score_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id UUID NOT NULL REFERENCES users(user_id),
        risk_score INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
        risk_factors JSONB NOT NULL,
        calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Agent Status table
    await query(`
      CREATE TABLE IF NOT EXISTS agent_status (
        status_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id UUID NOT NULL REFERENCES users(user_id) UNIQUE,
        current_risk_score INTEGER NOT NULL DEFAULT 0,
        risk_trend VARCHAR(20) DEFAULT 'Stable' CHECK (risk_trend IN ('Increasing', 'Stable', 'Decreasing')),
        cod_status VARCHAR(20) DEFAULT 'Allowed' CHECK (cod_status IN ('Allowed', 'Limited', 'High Risk', 'Critical Risk')),
        daily_cod_limit DECIMAL(10,2) DEFAULT 5000,
        current_exposure DECIMAL(10,2) DEFAULT 0,
        pending_collections DECIMAL(10,2) DEFAULT 0,
        last_deposit_time TIMESTAMP WITH TIME ZONE,
        status_reason TEXT,
        last_calculated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Decision Audit table
    await query(`
      CREATE TABLE IF NOT EXISTS decision_audit (
        audit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id UUID NOT NULL REFERENCES users(user_id),
        previous_status VARCHAR(20),
        new_status VARCHAR(20),
        previous_limit DECIMAL(10,2),
        new_limit DECIMAL(10,2),
        risk_score INTEGER,
        reason TEXT,
        triggered_by VARCHAR(50),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for performance
    await query(`CREATE INDEX IF NOT EXISTS idx_cod_ledger_agent_id ON cod_ledger(agent_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_cod_ledger_collection_timestamp ON cod_ledger(collection_timestamp)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_risk_scores_agent_id ON risk_scores(agent_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_risk_scores_calculated_at ON risk_scores(calculated_at)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_agent_status_agent_id ON agent_status(agent_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_decision_audit_agent_id ON decision_audit(agent_id)`);

    // Create triggers for updated_at
    await query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    const tables = ['users', 'areas', 'cod_ledger', 'agent_status'];
    for (const table of tables) {
      await query(`
        DROP TRIGGER IF EXISTS update_${table}_updated_at ON ${table};
        CREATE TRIGGER update_${table}_updated_at 
          BEFORE UPDATE ON ${table} 
          FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
      `);
    }

    console.log('✅ Database migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  }
};

// Run migration if called directly
if (require.main === module) {
  createTables()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { createTables };