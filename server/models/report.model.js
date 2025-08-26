const Joi = require('joi');

// Report validation schema
const reportSchema = Joi.object({
  id: Joi.string().optional(),
  title: Joi.string().min(3).max(200).required()
    .messages({
      'string.min': 'Title must be at least 3 characters long',
      'string.max': 'Title must not exceed 200 characters',
      'any.required': 'Title is required'
    }),
  
  description: Joi.string().min(10).max(2000).required()
    .messages({
      'string.min': 'Description must be at least 10 characters long',
      'string.max': 'Description must not exceed 2000 characters',
      'any.required': 'Description is required'
    }),
  
  author: Joi.string().min(2).max(100).required()
    .messages({
      'string.min': 'Author name must be at least 2 characters long',
      'string.max': 'Author name must not exceed 100 characters',
      'any.required': 'Author is required'
    }),
  
  severity: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium')
    .messages({
      'any.only': 'Severity must be one of: low, medium, high, critical'
    }),
  
  status: Joi.string().valid('pending', 'in-progress', 'resolved', 'closed').default('pending')
    .messages({
      'any.only': 'Status must be one of: pending, in-progress, resolved, closed'
    }),
  
  category: Joi.string().min(2).max(50).optional()
    .messages({
      'string.min': 'Category must be at least 2 characters long',
      'string.max': 'Category must not exceed 50 characters'
    }),
  
  environment: Joi.string().min(2).max(100).optional()
    .messages({
      'string.min': 'Environment must be at least 2 characters long',
      'string.max': 'Environment must not exceed 100 characters'
    }),
  
  tags: Joi.array().items(Joi.string().min(1).max(30)).max(10).default([])
    .messages({
      'array.max': 'Maximum 10 tags allowed',
      'string.min': 'Tag must not be empty',
      'string.max': 'Tag must not exceed 30 characters'
    }),
  
  steps: Joi.string().max(1000).optional()
    .messages({
      'string.max': 'Steps to reproduce must not exceed 1000 characters'
    }),
  
  expectedBehavior: Joi.string().max(500).optional()
    .messages({
      'string.max': 'Expected behavior must not exceed 500 characters'
    }),
  
  actualBehavior: Joi.string().max(500).optional()
    .messages({
      'string.max': 'Actual behavior must not exceed 500 characters'
    }),
  
  priority: Joi.number().integer().min(1).max(5).default(3)
    .messages({
      'number.base': 'Priority must be a number',
      'number.integer': 'Priority must be an integer',
      'number.min': 'Priority must be at least 1',
      'number.max': 'Priority must not exceed 5'
    }),
  
  createdAt: Joi.date().iso().default(() => new Date())
    .messages({
      'date.base': 'Created date must be a valid date',
      'date.format': 'Created date must be in ISO format'
    }),
  
  updatedAt: Joi.date().iso().optional()
    .messages({
      'date.base': 'Updated date must be a valid date',
      'date.format': 'Updated date must be in ISO format'
    }),
  
  assignedTo: Joi.string().min(2).max(100).optional()
    .messages({
      'string.min': 'Assigned to must be at least 2 characters long',
      'string.max': 'Assigned to must not exceed 100 characters'
    }),
  
  dueDate: Joi.date().iso().min('now').optional()
    .messages({
      'date.base': 'Due date must be a valid date',
      'date.format': 'Due date must be in ISO format',
      'date.min': 'Due date must be in the future'
    })
});

// Update report schema (allows partial updates)
const updateReportSchema = Joi.object({
  title: Joi.string().min(3).max(200).optional(),
  description: Joi.string().min(10).max(2000).optional(),
  severity: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
  status: Joi.string().valid('pending', 'in-progress', 'resolved', 'closed').optional(),
  category: Joi.string().min(2).max(50).optional(),
  environment: Joi.string().min(2).max(100).optional(),
  tags: Joi.array().items(Joi.string().min(1).max(30)).max(10).optional(),
  steps: Joi.string().max(1000).optional(),
  expectedBehavior: Joi.string().max(500).optional(),
  actualBehavior: Joi.string().max(500).optional(),
  priority: Joi.number().integer().min(1).max(5).optional(),
  assignedTo: Joi.string().min(2).max(100).optional(),
  dueDate: Joi.date().iso().min('now').optional()
});

// Search query schema
const searchQuerySchema = Joi.object({
  query: Joi.string().min(1).max(500).required()
    .messages({
      'string.min': 'Search query must not be empty',
      'string.max': 'Search query must not exceed 500 characters',
      'any.required': 'Search query is required'
    }),
  
  topK: Joi.number().integer().min(1).max(100).default(10)
    .messages({
      'number.base': 'TopK must be a number',
      'number.integer': 'TopK must be an integer',
      'number.min': 'TopK must be at least 1',
      'number.max': 'TopK must not exceed 100'
    }),
  
  filter: Joi.object({
    severity: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
    status: Joi.string().valid('pending', 'in-progress', 'resolved', 'closed').optional(),
    author: Joi.string().optional(),
    category: Joi.string().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    dateRange: Joi.object({
      start: Joi.date().iso().optional(),
      end: Joi.date().iso().optional()
    }).optional()
  }).optional()
});

// Filter reports schema
const filterReportsSchema = Joi.object({
  severity: Joi.string().valid('low', 'medium', 'high', 'critical').optional(),
  status: Joi.string().valid('pending', 'in-progress', 'resolved', 'closed').optional(),
  author: Joi.string().optional(),
  category: Joi.string().optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  dateRange: Joi.object({
    start: Joi.date().iso().optional(),
    end: Joi.date().iso().optional()
  }).optional(),
  topK: Joi.number().integer().min(1).max(1000).default(100)
});

// Validation functions
const validateReport = (data) => {
  return reportSchema.validate(data, { abortEarly: false });
};

const validateUpdateReport = (data) => {
  return updateReportSchema.validate(data, { abortEarly: false });
};

const validateSearchQuery = (data) => {
  return searchQuerySchema.validate(data, { abortEarly: false });
};

const validateFilterReports = (data) => {
  return filterReportsSchema.validate(data, { abortEarly: false });
};

// Helper function to format validation errors
const formatValidationErrors = (validationResult) => {
  if (!validationResult.error) return null;
  
  return validationResult.error.details.map(detail => ({
    field: detail.path.join('.'),
    message: detail.message,
    value: detail.context?.value
  }));
};

// Helper function to create a sample report
const createSampleReport = () => {
  return {
    title: 'Sample Issue Report',
    description: 'This is a sample issue description for testing purposes.',
    author: 'Test User',
    severity: 'medium',
    status: 'pending',
    category: 'bug',
    environment: 'development',
    tags: ['sample', 'test'],
    steps: '1. Open the application\n2. Navigate to the feature\n3. Observe the issue',
    expectedBehavior: 'Feature should work as expected',
    actualBehavior: 'Feature is not working properly',
    priority: 3,
    assignedTo: 'Developer Team',
    createdAt: new Date().toISOString()
  };
};

module.exports = {
  reportSchema,
  updateReportSchema,
  searchQuerySchema,
  filterReportsSchema,
  validateReport,
  validateUpdateReport,
  validateSearchQuery,
  validateFilterReports,
  formatValidationErrors,
  createSampleReport
};
