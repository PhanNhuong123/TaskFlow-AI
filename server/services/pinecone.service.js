const PineconeConfig = require('../config/pinecone');

class PineconeService {
  constructor() {
    this.pinecone = new PineconeConfig();
    this.index = this.pinecone.getIndex();
    this.namespace = this.pinecone.getNamespace();
  }

  /**
   * Upsert a report vector with metadata
   * @param {Object} report - Report data
   * @param {Array} vector - Vector embedding
   * @returns {Promise<Object>} Upsert result
   */
  async upsertReport(report, vector) {
    try {
      const vectorData = {
        id: report.id || `report-${Date.now()}`,
        values: vector,
        metadata: {
          reportId: report.id,
          author: report.author,
          severity: report.severity,
          createdAt: report.createdAt || new Date().toISOString(),
          tags: report.tags || [],
          status: report.status || 'pending',
          title: report.title,
          description: report.description,
          environment: report.environment,
          category: report.category
        }
      };

      const result = await this.index.upsert([vectorData]);
      
      // Log the result to debug
      console.log('Pinecone upsert result:', result);
      
      return {
        success: true,
        upsertedCount: 1, // Default to 1 since we're upserting one vector
        id: vectorData.id
      };
    } catch (error) {
      console.error('Error upserting report:', error);
      throw new Error(`Failed to upsert report: ${error.message}`);
    }
  }

  /**
   * Search for similar reports using vector similarity
   * @param {Array} queryVector - Query vector
   * @param {Object} options - Search options
   * @returns {Promise<Array>} Search results
   */
  async searchSimilarReports(queryVector, options = {}) {
    try {
      const {
        topK = 10,
        filter = {},
        includeMetadata = true,
        includeValues = false
      } = options;

      const queryResult = await this.index.query({
        vector: queryVector,
        topK,
        filter,
        includeMetadata,
        includeValues
      });

      return queryResult.matches.map(match => ({
        id: match.id,
        score: match.score,
        metadata: match.metadata,
        values: match.values
      }));
    } catch (error) {
      console.error('Error searching reports:', error);
      throw new Error(`Failed to search reports: ${error.message}`);
    }
  }

  /**
   * Get a specific report by ID
   * @param {string} id - Report ID
   * @returns {Promise<Object|null>} Report data
   */
  async getReport(id) {
    try {
      const result = await this.index.fetch([id]);
      
      if (result.vectors[id]) {
        const vector = result.vectors[id];
        return {
          id: vector.id,
          values: vector.values,
          metadata: vector.metadata
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching report:', error);
      throw new Error(`Failed to fetch report: ${error.message}`);
    }
  }

  /**
   * Update report metadata
   * @param {string} id - Report ID
   * @param {Object} metadata - Updated metadata
   * @returns {Promise<Object>} Update result
   */
  async updateReportMetadata(id, metadata) {
    try {
      // First fetch the existing report
      const existingReport = await this.getReport(id);
      if (!existingReport) {
        throw new Error('Report not found');
      }

      // Update metadata
      const updatedMetadata = {
        ...existingReport.metadata,
        ...metadata,
        updatedAt: new Date().toISOString()
      };

      // Upsert with updated metadata
      const result = await this.index.upsert([{
        id,
        values: existingReport.values,
        metadata: updatedMetadata
      }]);

      return {
        success: true,
        upsertedCount: result.upsertedCount,
        id
      };
    } catch (error) {
      console.error('Error updating report metadata:', error);
      throw new Error(`Failed to update report: ${error.message}`);
    }
  }

  /**
   * Delete a report
   * @param {string} id - Report ID
   * @returns {Promise<Object>} Delete result
   */
  async deleteReport(id) {
    try {
      const result = await this.index.deleteOne(id);
      
      return {
        success: true,
        deletedCount: result.deletedCount || 1,
        id
      };
    } catch (error) {
      console.error('Error deleting report:', error);
      throw new Error(`Failed to delete report: ${error.message}`);
    }
  }

  /**
   * Get index statistics
   * @returns {Promise<Object>} Index stats
   */
  async getIndexStats() {
    try {
      return await this.pinecone.getIndexStats();
    } catch (error) {
      console.error('Error getting index stats:', error);
      throw new Error(`Failed to get index stats: ${error.message}`);
    }
  }

  /**
   * Get reports by filter criteria
   * @param {Object} filter - Filter criteria
   * @param {number} topK - Number of results to return
   * @returns {Promise<Array>} Filtered reports
   */
  async getReportsByFilter(filter, topK = 100) {
    try {
      // Create a dummy vector for metadata-only queries
      const dummyVector = new Array(1536).fill(0);
      
      const result = await this.index.query({
        vector: dummyVector,
        topK,
        filter,
        includeMetadata: true,
        includeValues: false
      });

      return result.matches.map(match => ({
        id: match.id,
        metadata: match.metadata
      }));
    } catch (error) {
      console.error('Error filtering reports:', error);
      throw new Error(`Failed to filter reports: ${error.message}`);
    }
  }

  /**
   * Batch upsert multiple reports
   * @param {Array} reports - Array of reports with vectors
   * @returns {Promise<Object>} Batch upsert result
   */
  async batchUpsertReports(reports) {
    try {
      const vectors = reports.map(report => ({
        id: report.id || `report-${Date.now()}-${Math.random()}`,
        values: report.vector,
        metadata: {
          reportId: report.id,
          author: report.author,
          severity: report.severity,
          createdAt: report.createdAt || new Date().toISOString(),
          tags: report.tags || [],
          status: report.status || 'pending',
          title: report.title,
          description: report.description,
          environment: report.environment,
          category: report.category
        }
      }));

      const result = await this.index.upsert(vectors);
      
      return {
        success: true,
        upsertedCount: result.upsertedCount,
        totalSubmitted: vectors.length
      };
    } catch (error) {
      console.error('Error batch upserting reports:', error);
      throw new Error(`Failed to batch upsert reports: ${error.message}`);
    }
  }
}

module.exports = PineconeService;
