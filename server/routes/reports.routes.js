const express = require('express');
const ReportsService = require('../services/reports.service');
const { 
  validateCreateReport, 
  validateUpdateReport, 
  validateReportId 
} = require('../middleware/report-validation.middleware');

const router = express.Router();
const reportsService = new ReportsService();

/**
 * @route   POST /api/reports
 * @desc    Create a new report
 * @access  Public (for now, can be restricted later)
 */
router.post('/', validateCreateReport, async (req, res) => {
  try {
    const result = await reportsService.createReport(req.body);
    
    res.status(201).json({
      status: 'success',
      message: 'Báo cáo đã được tạo thành công',
      data: result
    });
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Không thể tạo báo cáo',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/reports
 * @desc    Get all reports with optional filtering
 * @access  Public (for now, can be restricted later)
 */
router.get('/', async (req, res) => {
  try {
    const { 
      limit = 50, 
      offset = 0, 
      severity, 
      status, 
      category, 
      priority,
      author,
      environment,
      tags
    } = req.query;

    // Build filters object
    const filters = {};
    if (severity) filters.severity = severity;
    if (status) filters.status = status;
    if (category) filters.category = category;
    if (priority) filters.priority = priority;
    if (author) filters.author = author;
    if (environment) filters.environment = environment;
    if (tags) filters.tags = tags.split(',');

    const result = await reportsService.getReports(
      filters, 
      parseInt(limit), 
      parseInt(offset)
    );
    
    res.json({
      status: 'success',
      data: result,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Error getting reports:', error);
    res.status(500).json({
      status: 'error',
      message: 'Không thể lấy danh sách báo cáo',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/reports/:id
 * @desc    Get a specific report by ID
 * @access  Public (for now, can be restricted later)
 */
router.get('/:id', validateReportId, async (req, res) => {
  try {
    const report = await reportsService.getReportById(req.params.id);
    
    if (!report) {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy báo cáo'
      });
    }
    
    res.json({
      status: 'success',
      data: report
    });
  } catch (error) {
    console.error('Error getting report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Không thể lấy báo cáo',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   PUT /api/reports/:id
 * @desc    Update an existing report
 * @access  Public (for now, can be restricted later)
 */
router.put('/:id', validateReportId, validateUpdateReport, async (req, res) => {
  try {
    const result = await reportsService.updateReport(req.params.id, req.body);
    
    res.json({
      status: 'success',
      message: 'Báo cáo đã được cập nhật thành công',
      data: result
    });
  } catch (error) {
    console.error('Error updating report:', error);
    
    if (error.message === 'Report not found') {
      return res.status(404).json({
        status: 'error',
        message: 'Không tìm thấy báo cáo'
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Không thể cập nhật báo cáo',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   DELETE /api/reports/:id
 * @desc    Delete a report
 * @access  Public (for now, can be restricted later)
 */
router.delete('/:id', validateReportId, async (req, res) => {
  try {
    const result = await reportsService.deleteReport(req.params.id);
    
    res.json({
      status: 'success',
      message: 'Báo cáo đã được xóa thành công',
      data: result
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({
      status: 'error',
      message: 'Không thể xóa báo cáo',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   POST /api/reports/search
 * @desc    Search reports by similarity
 * @access  Public (for now, can be restricted later)
 */
router.post('/search', async (req, res) => {
  try {
    const { query, options = {} } = req.body;
    
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Truy vấn tìm kiếm là bắt buộc'
      });
    }
    
    const result = await reportsService.searchReports(query.trim(), options);
    
    res.json({
      status: 'success',
      data: result
    });
  } catch (error) {
    console.error('Error searching reports:', error);
    res.status(500).json({
      status: 'error',
      message: 'Không thể tìm kiếm báo cáo',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
