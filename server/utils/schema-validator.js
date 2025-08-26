const { validateReport, validateUpdateReport, formatValidationErrors } = require('../models/report.model');

class SchemaValidator {
  /**
   * Validate report data before upserting to Pinecone
   * @param {Object} report - Report data to validate
   * @returns {Object} Validation result
   */
  static validateReportForPinecone(report) {
    // First validate the report structure
    const validationResult = validateReport(report);
    
    if (validationResult.error) {
      return {
        isValid: false,
        errors: formatValidationErrors(validationResult),
        message: 'Report validation failed'
      };
    }

    // Validate metadata field lengths and types
    const metadataErrors = this.validateMetadataFields(report);
    
    if (metadataErrors.length > 0) {
      return {
        isValid: false,
        errors: metadataErrors,
        message: 'Metadata validation failed'
      };
    }

    return {
      isValid: true,
      data: validationResult.value,
      message: 'Report is valid for Pinecone'
    };
  }

  /**
   * Validate metadata fields against Pinecone constraints
   * @param {Object} report - Report data
   * @returns {Array} Array of validation errors
   */
  static validateMetadataFields(report) {
    const errors = [];

    // Check indexed field constraints
    if (report.reportId && typeof report.reportId !== 'string') {
      errors.push({
        field: 'reportId',
        message: 'reportId must be a string',
        value: report.reportId
      });
    }

    if (report.author && (typeof report.author !== 'string' || report.author.length > 100)) {
      errors.push({
        field: 'author',
        message: 'author must be a string with max 100 characters',
        value: report.author
      });
    }

    if (report.severity && !['low', 'medium', 'high', 'critical'].includes(report.severity)) {
      errors.push({
        field: 'severity',
        message: 'severity must be one of: low, medium, high, critical',
        value: report.severity
      });
    }

    if (report.status && !['pending', 'in-progress', 'resolved', 'closed'].includes(report.status)) {
      errors.push({
        field: 'status',
        message: 'status must be one of: pending, in-progress, resolved, closed',
        value: report.status
      });
    }

    if (report.createdAt) {
      const date = new Date(report.createdAt);
      if (isNaN(date.getTime())) {
        errors.push({
          field: 'createdAt',
          message: 'createdAt must be a valid ISO date string',
          value: report.createdAt
        });
      }
    }

    if (report.tags && Array.isArray(report.tags)) {
      if (report.tags.length > 10) {
        errors.push({
          field: 'tags',
          message: 'Maximum 10 tags allowed',
          value: report.tags
        });
      }
      
      report.tags.forEach((tag, index) => {
        if (typeof tag !== 'string' || tag.length > 30) {
          errors.push({
            field: `tags[${index}]`,
            message: 'Each tag must be a string with max 30 characters',
            value: tag
          });
        }
      });
    }

    // Check non-indexed field constraints
    if (report.title && (typeof report.title !== 'string' || report.title.length > 200)) {
      errors.push({
        field: 'title',
        message: 'title must be a string with max 200 characters',
        value: report.title
      });
    }

    if (report.description && (typeof report.description !== 'string' || report.description.length > 2000)) {
      errors.push({
        field: 'description',
        message: 'description must be a string with max 2000 characters',
        value: report.description
      });
    }

    if (report.category && (typeof report.category !== 'string' || report.category.length > 50)) {
      errors.push({
        field: 'category',
        message: 'category must be a string with max 50 characters',
        value: report.category
      });
    }

    if (report.environment && (typeof report.environment !== 'string' || report.environment.length > 100)) {
      errors.push({
        field: 'environment',
        message: 'environment must be a string with max 100 characters',
        value: report.environment
      });
    }

    if (report.steps && (typeof report.steps !== 'string' || report.steps.length > 1000)) {
      errors.push({
        field: 'steps',
        message: 'steps must be a string with max 1000 characters',
        value: report.steps
      });
    }

    if (report.expectedBehavior && (typeof report.expectedBehavior !== 'string' || report.expectedBehavior.length > 500)) {
      errors.push({
        field: 'expectedBehavior',
        message: 'expectedBehavior must be a string with max 500 characters',
        value: report.expectedBehavior
      });
    }

    if (report.actualBehavior && (typeof report.actualBehavior !== 'string' || report.actualBehavior.length > 500)) {
      errors.push({
        field: 'actualBehavior',
        message: 'actualBehavior must be a string with max 500 characters',
        value: report.actualBehavior
      });
    }

    if (report.priority && (typeof report.priority !== 'number' || report.priority < 1 || report.priority > 5)) {
      errors.push({
        field: 'priority',
        message: 'priority must be a number between 1 and 5',
        value: report.priority
      });
    }

    if (report.assignedTo && (typeof report.assignedTo !== 'string' || report.assignedTo.length > 100)) {
      errors.push({
        field: 'assignedTo',
        message: 'assignedTo must be a string with max 100 characters',
        value: report.assignedTo
      });
    }

    if (report.dueDate) {
      const date = new Date(report.dueDate);
      if (isNaN(date.getTime())) {
        errors.push({
          field: 'dueDate',
          message: 'dueDate must be a valid ISO date string',
          value: report.dueDate
        });
      } else if (date <= new Date()) {
        errors.push({
          field: 'dueDate',
          message: 'dueDate must be in the future',
          value: report.dueDate
        });
      }
    }

    return errors;
  }

  /**
   * Sanitize report data for Pinecone storage
   * @param {Object} report - Raw report data
   * @returns {Object} Sanitized report data
   */
  static sanitizeReportForPinecone(report) {
    const sanitized = { ...report };

    // Ensure required fields have defaults
    if (!sanitized.createdAt) {
      sanitized.createdAt = new Date().toISOString();
    }

    if (!sanitized.status) {
      sanitized.status = 'pending';
    }

    if (!sanitized.severity) {
      sanitized.severity = 'medium';
    }

    if (!sanitized.priority) {
      sanitized.priority = 3;
    }

    if (!sanitized.tags) {
      sanitized.tags = [];
    }

    // Truncate fields that exceed limits
    if (sanitized.title && sanitized.title.length > 200) {
      sanitized.title = sanitized.title.substring(0, 197) + '...';
    }

    if (sanitized.description && sanitized.description.length > 2000) {
      sanitized.description = sanitized.description.substring(0, 1997) + '...';
    }

    if (sanitized.author && sanitized.author.length > 100) {
      sanitized.author = sanitized.author.substring(0, 100);
    }

    // Ensure tags array is properly formatted
    if (Array.isArray(sanitized.tags)) {
      sanitized.tags = sanitized.tags
        .filter(tag => typeof tag === 'string' && tag.trim().length > 0)
        .map(tag => tag.trim().substring(0, 30))
        .slice(0, 10);
    }

    return sanitized;
  }

  /**
   * Generate a sample report that meets all schema requirements
   * @returns {Object} Sample report data
   */
  static generateSampleReport() {
    return {
      title: 'Sample Issue Report - Login Button Not Responding',
      description: 'This is a comprehensive sample issue description that demonstrates the proper format and length for issue reports. It includes all necessary details to help developers understand and reproduce the problem.',
      author: 'Test User',
      severity: 'medium',
      status: 'pending',
      category: 'bug',
      environment: 'development',
      tags: ['bug', 'frontend', 'react', 'ui', 'login'],
      steps: '1. Open the application in a web browser\n2. Navigate to the login page\n3. Click the login button\n4. Observe that nothing happens',
      expectedBehavior: 'The login button should respond to clicks and initiate the authentication process',
      actualBehavior: 'The login button appears to be unresponsive to user interactions',
      priority: 3,
      assignedTo: 'Frontend Development Team',
      createdAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
    };
  }
}

module.exports = SchemaValidator;
