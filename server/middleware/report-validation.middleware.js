const Joi = require('joi');

// Validation schema for creating/updating reports
const reportSchema = Joi.object({
  title: Joi.string()
    .min(5)
    .max(200)
    .required()
    .messages({
      'string.min': 'Tiêu đề phải có ít nhất 5 ký tự',
      'string.max': 'Tiêu đề không được quá 200 ký tự',
      'any.required': 'Tiêu đề là bắt buộc'
    }),
  
  description: Joi.string()
    .min(10)
    .max(2000)
    .required()
    .messages({
      'string.min': 'Mô tả phải có ít nhất 10 ký tự',
      'string.max': 'Mô tả không được quá 2000 ký tự',
      'any.required': 'Mô tả là bắt buộc'
    }),
  
  author: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Tên tác giả phải có ít nhất 2 ký tự',
      'string.max': 'Tên tác giả không được quá 100 ký tự',
      'any.required': 'Tên tác giả là bắt buộc'
    }),
  
  severity: Joi.string()
    .valid('low', 'medium', 'high', 'critical')
    .default('medium')
    .messages({
      'any.only': 'Mức độ nghiêm trọng phải là: low, medium, high, hoặc critical'
    }),
  
  status: Joi.string()
    .valid('pending', 'in-progress', 'resolved', 'closed')
    .default('pending')
    .messages({
      'any.only': 'Trạng thái phải là: pending, in-progress, resolved, hoặc closed'
    }),
  
  category: Joi.string()
    .min(2)
    .max(50)
    .default('general')
    .messages({
      'string.min': 'Danh mục phải có ít nhất 2 ký tự',
      'string.max': 'Danh mục không được quá 50 ký tự'
    }),
  
  environment: Joi.string()
    .min(2)
    .max(50)
    .default('production')
    .messages({
      'string.min': 'Môi trường phải có ít nhất 2 ký tự',
      'string.max': 'Môi trường không được quá 50 ký tự'
    }),
  
  steps: Joi.string()
    .max(1000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Các bước không được quá 1000 ký tự'
    }),
  
  expectedBehavior: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Hành vi mong đợi không được quá 500 ký tự'
    }),
  
  actualBehavior: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Hành vi thực tế không được quá 500 ký tự'
    }),
  
  priority: Joi.string()
    .valid('low', 'medium', 'high', 'urgent')
    .default('medium')
    .messages({
      'any.only': 'Mức độ ưu tiên phải là: low, medium, high, hoặc urgent'
    }),
  
  assignedTo: Joi.string()
    .min(2)
    .max(100)
    .allow(null)
    .optional()
    .messages({
      'string.min': 'Tên người được giao phải có ít nhất 2 ký tự',
      'string.max': 'Tên người được giao không được quá 100 ký tự'
    }),
  
  dueDate: Joi.date()
    .min('now')
    .allow(null)
    .optional()
    .messages({
      'date.min': 'Ngày hạn không được là ngày trong quá khứ'
    }),
  
  tags: Joi.array()
    .items(Joi.string().min(1).max(30))
    .max(10)
    .default([])
    .messages({
      'array.max': 'Không được quá 10 tags',
      'string.min': 'Mỗi tag phải có ít nhất 1 ký tự',
      'string.max': 'Mỗi tag không được quá 30 ký tự'
    })
});

// Validation schema for updating reports (all fields optional)
const reportUpdateSchema = Joi.object({
  title: Joi.string()
    .min(5)
    .max(200)
    .optional()
    .messages({
      'string.min': 'Tiêu đề phải có ít nhất 5 ký tự',
      'string.max': 'Tiêu đề không được quá 200 ký tự'
    }),
  
  description: Joi.string()
    .min(10)
    .max(2000)
    .optional()
    .messages({
      'string.min': 'Mô tả phải có ít nhất 10 ký tự',
      'string.max': 'Mô tả không được quá 2000 ký tự'
    }),
  
  author: Joi.string()
    .min(2)
    .max(100)
    .optional()
    .messages({
      'string.min': 'Tên tác giả phải có ít nhất 2 ký tự',
      'string.max': 'Tên tác giả không được quá 100 ký tự'
    }),
  
  severity: Joi.string()
    .valid('low', 'medium', 'high', 'critical')
    .optional()
    .messages({
      'any.only': 'Mức độ nghiêm trọng phải là: low, medium, high, hoặc critical'
    }),
  
  status: Joi.string()
    .valid('pending', 'in-progress', 'resolved', 'closed')
    .optional()
    .messages({
      'any.only': 'Trạng thái phải là: pending, in-progress, resolved, hoặc closed'
    }),
  
  category: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Danh mục phải có ít nhất 2 ký tự',
      'string.max': 'Danh mục không được quá 50 ký tự'
    }),
  
  environment: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'Môi trường phải có ít nhất 2 ký tự',
      'string.max': 'Môi trường không được quá 50 ký tự'
    }),
  
  steps: Joi.string()
    .max(1000)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Các bước không được quá 1000 ký tự'
    }),
  
  expectedBehavior: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Hành vi mong đợi không được quá 500 ký tự'
    }),
  
  actualBehavior: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'Hành vi thực tế không được quá 500 ký tự'
    }),
  
  priority: Joi.string()
    .valid('low', 'medium', 'high', 'urgent')
    .optional()
    .messages({
      'any.only': 'Mức độ ưu tiên phải là: low, medium, high, hoặc urgent'
    }),
  
  assignedTo: Joi.string()
    .min(2)
    .max(100)
    .allow(null)
    .optional()
    .messages({
      'string.min': 'Tên người được giao phải có ít nhất 2 ký tự',
      'string.max': 'Tên người được giao không được quá 100 ký tự'
    }),
  
  dueDate: Joi.date()
    .min('now')
    .allow(null)
    .optional()
    .messages({
      'date.min': 'Ngày hạn không được là ngày trong quá khứ'
    }),
  
  tags: Joi.array()
    .items(Joi.string().min(1).max(30))
    .max(10)
    .optional()
    .messages({
      'array.max': 'Không được quá 10 tags',
      'string.min': 'Mỗi tag phải có ít nhất 1 ký tự',
      'string.max': 'Mỗi tag không được quá 30 ký tự'
    })
});

// Middleware to validate report creation
const validateCreateReport = (req, res, next) => {
  const { error, value } = reportSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      status: 'error',
      message: 'Dữ liệu không hợp lệ',
      details: error.details.map(detail => detail.message)
    });
  }
  
  // Replace req.body with validated data
  req.body = value;
  next();
};

// Middleware to validate report updates
const validateUpdateReport = (req, res, next) => {
  const { error, value } = reportUpdateSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({
      status: 'error',
      message: 'Dữ liệu cập nhật không hợp lệ',
      details: error.details.map(detail => detail.message)
    });
  }
  
  // Replace req.body with validated data
  req.body = value;
  next();
};

// Middleware to validate report ID
const validateReportId = (req, res, next) => {
  const { id } = req.params;
  
  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'ID báo cáo không hợp lệ'
    });
  }
  
  // Clean the ID
  req.params.id = id.trim();
  next();
};

module.exports = {
  validateCreateReport,
  validateUpdateReport,
  validateReportId
};
