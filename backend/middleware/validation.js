const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    next();
  };
};

// Validation schemas
const schemas = {
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),

  createUser: Joi.object({
    name: Joi.string().min(2).max(255).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('delivery-partner', 'warehouse-manager', 'company-manager').required(),
    assigned_area: Joi.string().max(100).optional()
  }),

  codCollection: Joi.object({
    order_id: Joi.string().required(),
    cod_amount: Joi.number().positive().required(),
    collection_timestamp: Joi.date().iso().required(),
    area_id: Joi.string().uuid().optional()
  }),

  warehouseDeposit: Joi.object({
    ledger_id: Joi.string().uuid().required(),
    deposited_amount: Joi.number().positive().required(),
    deposit_timestamp: Joi.date().iso().required()
  }),

  updateArea: Joi.object({
    area_name: Joi.string().max(255).optional(),
    risk_level: Joi.string().valid('Low', 'Medium', 'High').optional(),
    risk_factor: Joi.number().min(0.1).max(5.0).optional(),
    cod_policy: Joi.string().max(50).optional()
  })
};

module.exports = {
  validate,
  schemas
};