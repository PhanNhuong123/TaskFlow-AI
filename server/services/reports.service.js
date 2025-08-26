const PineconeService = require('./pinecone.service');
const { v4: uuidv4 } = require('uuid');

class ReportsService {
  constructor() {
    this.pineconeService = new PineconeService();
  }

  /**
   * Create a new report
   * @param {Object} reportData - Report data
   * @returns {Promise<Object>} Created report
   */
  async createReport(reportData) {
    try {
      // Generate unique ID
      const reportId = uuidv4();
      
      // Prepare report object
      const report = {
        id: reportId,
        title: reportData.title,
        description: reportData.description,
        author: reportData.author,
        severity: reportData.severity || 'medium',
        status: reportData.status || 'pending',
        category: reportData.category || 'general',
        environment: reportData.environment || 'production',
        steps: reportData.steps || '',
        expectedBehavior: reportData.expectedBehavior || '',
        actualBehavior: reportData.actualBehavior || '',
        priority: reportData.priority || 'medium',
        assignedTo: reportData.assignedTo || null,
        dueDate: reportData.dueDate || null,
        tags: reportData.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // For now, we'll create a dummy vector (in real implementation, this would come from AI embedding)
      const dummyVector = Array.from({ length: 1536 }, () => Math.random() * 2 - 1);
      
      // Upsert to Pinecone
      const upsertResult = await this.pineconeService.upsertReport(report, dummyVector);
      
      if (upsertResult.success) {
        return {
          success: true,
          report: report,
          upsertedCount: upsertResult.upsertedCount
        };
      } else {
        throw new Error('Failed to upsert report to Pinecone');
      }
    } catch (error) {
      console.error('Error creating report:', error);
      throw new Error(`Failed to create report: ${error.message}`);
    }
  }

  /**
   * Get all reports with optional filtering
   * @param {Object} filters - Filter options
   * @param {number} limit - Maximum number of results
   * @param {number} offset - Offset for pagination
   * @returns {Promise<Array>} Reports array
   */
  async getReports(filters = {}, limit = 50, offset = 0) {
    try {
      // Build Pinecone filter
      const pineconeFilter = this.buildPineconeFilter(filters);
      
      // Query Pinecone to get all reports
      const reports = await this.pineconeService.getReportsByFilter(pineconeFilter, limit + offset);
      
      if (reports && Array.isArray(reports)) {
        // Apply offset and limit
        const paginatedReports = reports.slice(offset, offset + limit);
        return paginatedReports;
      } else {
        console.warn('No reports found or query failed, returning empty array');
        return [];
      }
    } catch (error) {
      console.error('Error getting reports:', error);
      // Return empty array instead of throwing error to prevent frontend crash
      return [];
    }
  }

  /**
   * Get a specific report by ID
   * @param {string} id - Report ID
   * @returns {Promise<Object|null>} Report data
   */
  async getReportById(id) {
    try {
      const report = await this.pineconeService.getReport(id);
      return report;
    } catch (error) {
      console.error('Error getting report by ID:', error);
      throw new Error(`Failed to get report: ${error.message}`);
    }
  }

  /**
   * Update an existing report
   * @param {string} id - Report ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated report
   */
  async updateReport(id, updateData) {
    try {
      // First, get the existing report
      const existingReport = await this.pineconeService.getReport(id);
      
      if (!existingReport) {
        throw new Error('Report not found');
      }

      // Update the report data
      const updatedReport = {
        ...existingReport,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      // For now, we'll create a dummy vector (in real implementation, this would be updated based on new content)
      const dummyVector = Array.from({ length: 1536 }, () => Math.random() * 2 - 1);
      
      // Upsert updated report to Pinecone
      const upsertResult = await this.pineconeService.upsertReport(updatedReport, dummyVector);
      
      if (upsertResult.success) {
        return {
          success: true,
          report: updatedReport,
          upsertedCount: upsertResult.upsertedCount
        };
      } else {
        throw new Error('Failed to update report in Pinecone');
      }
    } catch (error) {
      console.error('Error updating report:', error);
      throw new Error(`Failed to update report: ${error.message}`);
    }
  }

  /**
   * Delete a report
   * @param {string} id - Report ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteReport(id) {
    try {
      // For now, we'll return a message indicating this needs to be implemented
      // In real implementation, this would delete from Pinecone
      return {
        message: 'Delete report functionality needs to be implemented with proper Pinecone deletion',
        reportId: id
      };
    } catch (error) {
      console.error('Error deleting report:', error);
      throw new Error(`Failed to delete report: ${error.message}`);
    }
  }

  /**
   * Search reports by similarity
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Array>} Search results
   */
  async searchReports(query, options = {}) {
    try {
      // For now, we'll return a message indicating this needs to be implemented
      // In real implementation, this would use AI embedding and Pinecone similarity search
      return {
        message: 'Search reports functionality needs to be implemented with AI embedding and Pinecone similarity search',
        query,
        options
      };
    } catch (error) {
      console.error('Error searching reports:', error);
      throw new Error(`Failed to search reports: ${error.message}`);
    }
  }

  /**
   * Build Pinecone filter from application filters
   * @param {Object} filters - Application filters
   * @returns {Object} Pinecone filter
   */
  buildPineconeFilter(filters) {
    const pineconeFilter = {};
    
    if (filters.severity) {
      pineconeFilter.severity = { $eq: filters.severity };
    }
    if (filters.status) {
      pineconeFilter.status = { $eq: filters.status };
    }
    if (filters.category) {
      pineconeFilter.category = { $eq: filters.category };
    }
    if (filters.priority) {
      pineconeFilter.priority = { $eq: filters.priority };
    }
    if (filters.author) {
      pineconeFilter.author = { $eq: filters.author };
    }
    if (filters.environment) {
      pineconeFilter.environment = { $eq: filters.environment };
    }
    if (filters.tags && filters.tags.length > 0) {
      pineconeFilter.tags = { $in: filters.tags };
    }
    
    return Object.keys(pineconeFilter).length > 0 ? pineconeFilter : undefined;
  }
}

module.exports = ReportsService;
