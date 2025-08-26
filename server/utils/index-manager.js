const PineconeConfig = require('../config/pinecone');

class IndexManager {
  constructor() {
    this.pinecone = new PineconeConfig();
    this.index = this.pinecone.getIndex();
    this.namespace = this.pinecone.getNamespace();
  }

  /**
   * Get comprehensive index information
   * @returns {Promise<Object>} Index information
   */
  async getIndexInfo() {
    try {
      const indexExists = await this.pinecone.indexExists();
      if (!indexExists) {
        return {
          exists: false,
          message: 'Index does not exist'
        };
      }

      const config = await this.pinecone.getIndexConfig();
      const stats = await this.pinecone.getIndexStats();
      
      return {
        exists: true,
        name: this.pinecone.getIndexName(),
        namespace: this.namespace,
        environment: this.pinecone.environment,
        config: {
          dimension: config.dimension,
          metric: config.metric,
          podType: config.podType,
          status: config.status
        },
        stats: {
          totalVectors: stats.totalVectorCount || 0,
          namespaces: Object.keys(stats.namespaces || {}).length,
          namespaceStats: stats.namespaces || {}
        },
        health: await this.checkIndexHealth()
      };
    } catch (error) {
      console.error('Error getting index info:', error);
      throw error;
    }
  }

  /**
   * Check index health and performance
   * @returns {Promise<Object>} Health status
   */
  async checkIndexHealth() {
    try {
      const startTime = Date.now();
      
      // Test query performance
      const queryResult = await this.index.query({
        vector: new Array(1536).fill(0.1),
        topK: 1,
        namespace: this.namespace,
        includeMetadata: false
      });
      
      const queryTime = Date.now() - startTime;
      
      return {
        status: 'healthy',
        queryLatency: queryTime,
        lastChecked: new Date().toISOString(),
        performance: queryTime < 100 ? 'excellent' : queryTime < 500 ? 'good' : 'acceptable'
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        lastChecked: new Date().toISOString()
      };
    }
  }

  /**
   * Monitor index performance over time
   * @param {number} duration - Monitoring duration in minutes
   * @returns {Promise<Object>} Performance metrics
   */
  async monitorPerformance(duration = 5) {
    const metrics = {
      startTime: new Date().toISOString(),
      duration: `${duration} minutes`,
      queries: [],
      averageLatency: 0,
      totalQueries: 0,
      errors: 0
    };

    const endTime = Date.now() + (duration * 60 * 1000);
    
    while (Date.now() < endTime) {
      try {
        const startTime = Date.now();
        
        await this.index.query({
          vector: new Array(1536).fill(0.1),
          topK: 1,
          namespace: this.namespace,
          includeMetadata: false
        });
        
        const latency = Date.now() - startTime;
        metrics.queries.push(latency);
        metrics.totalQueries++;
        
        // Wait 10 seconds between queries
        await new Promise(resolve => setTimeout(resolve, 10000));
        
      } catch (error) {
        metrics.errors++;
        console.error('Query error during monitoring:', error.message);
      }
    }

    // Calculate averages
    if (metrics.queries.length > 0) {
      metrics.averageLatency = metrics.queries.reduce((a, b) => a + b, 0) / metrics.queries.length;
      metrics.minLatency = Math.min(...metrics.queries);
      metrics.maxLatency = Math.max(...metrics.queries);
    }

    metrics.endTime = new Date().toISOString();
    return metrics;
  }

  /**
   * Get namespace statistics
   * @returns {Promise<Object>} Namespace statistics
   */
  async getNamespaceStats() {
    try {
      const stats = await this.pinecone.getIndexStats();
      const namespaceStats = stats.namespaces?.[this.namespace];
      
      if (!namespaceStats) {
        return {
          namespace: this.namespace,
          vectorCount: 0,
          message: 'Namespace is empty or does not exist'
        };
      }

      return {
        namespace: this.namespace,
        vectorCount: namespaceStats.vectorCount || 0,
        dimension: stats.dimension,
        totalVectors: stats.totalVectorCount || 0,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting namespace stats:', error);
      throw error;
    }
  }

  /**
   * Validate index configuration against expected schema
   * @returns {Promise<Object>} Validation result
   */
  async validateConfiguration() {
    try {
      const config = await this.pinecone.getIndexConfig();
      if (!config) {
        return {
          valid: false,
          message: 'Index configuration not found',
          errors: ['Index does not exist']
        };
      }

      const errors = [];
      const warnings = [];

      // Check required configuration
      if (config.dimension !== 1536) {
        errors.push(`Expected dimension 1536, got ${config.dimension}`);
      }

      if (config.metric !== 'cosine') {
        errors.push(`Expected metric 'cosine', got '${config.metric}'`);
      }

      if (config.podType !== 'p1.x1') {
        warnings.push(`Expected pod type 'p1.x1', got '${config.podType}' (this may affect cost/performance)`);
      }

      // Check index status
      if (config.status === 'Initializing') {
        warnings.push('Index is still initializing');
      } else if (config.status !== 'Ready') {
        errors.push(`Index status is '${config.status}', expected 'Ready'`);
      }

      return {
        valid: errors.length === 0,
        message: errors.length === 0 ? 'Configuration is valid' : 'Configuration has errors',
        errors,
        warnings,
        config: {
          dimension: config.dimension,
          metric: config.metric,
          podType: config.podType,
          status: config.status
        }
      };
    } catch (error) {
      console.error('Error validating configuration:', error);
      return {
        valid: false,
        message: 'Error validating configuration',
        errors: [error.message]
      };
    }
  }

  /**
   * Get index usage recommendations
   * @returns {Promise<Object>} Recommendations
   */
  async getRecommendations() {
    try {
      const stats = await this.pinecone.getIndexStats();
      const config = await this.pinecone.getIndexConfig();
      const recommendations = [];

      // Check vector count
      const totalVectors = stats.totalVectorCount || 0;
      if (totalVectors === 0) {
        recommendations.push({
          type: 'info',
          message: 'Index is empty. Consider adding sample data for testing.',
          priority: 'low'
        });
      } else if (totalVectors > 100000) {
        recommendations.push({
          type: 'warning',
          message: 'High vector count detected. Consider upgrading pod type for better performance.',
          priority: 'medium'
        });
      }

      // Check pod type
      if (config.podType === 'p1.x1' && totalVectors > 50000) {
        recommendations.push({
          type: 'upgrade',
          message: 'Consider upgrading to p1.x2 for better performance with current vector count.',
          priority: 'high'
        });
      }

      // Check namespace usage
      const namespaces = Object.keys(stats.namespaces || {});
      if (namespaces.length === 0) {
        recommendations.push({
          type: 'info',
          message: 'No namespaces in use. Consider creating a namespace for organization.',
          priority: 'low'
        });
      } else if (namespaces.length > 5) {
        recommendations.push({
          type: 'warning',
          message: 'Many namespaces detected. Consider consolidating for better performance.',
          priority: 'medium'
        });
      }

      return {
        totalVectors,
        podType: config.podType,
        namespaces: namespaces.length,
        recommendations: recommendations.sort((a, b) => {
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        })
      };
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return {
        recommendations: [{
          type: 'error',
          message: 'Unable to generate recommendations',
          priority: 'high'
        }]
      };
    }
  }

  /**
   * Export index configuration for backup
   * @returns {Promise<Object>} Export data
   */
  async exportConfiguration() {
    try {
      const config = await this.pinecone.getIndexConfig();
      const stats = await this.pinecone.getIndexStats();
      
      return {
        exportDate: new Date().toISOString(),
        indexName: this.pinecone.getIndexName(),
        environment: this.pinecone.environment,
        configuration: {
          dimension: config.dimension,
          metric: config.metric,
          podType: config.podType,
          status: config.status
        },
        statistics: {
          totalVectors: stats.totalVectorCount || 0,
          namespaces: stats.namespaces || {}
        },
        metadata: {
          indexedFields: ['reportId', 'author', 'severity', 'createdAt', 'tags', 'status'],
          nonIndexedFields: ['title', 'description', 'category', 'environment', 'steps', 'expectedBehavior', 'actualBehavior', 'priority', 'assignedTo', 'dueDate', 'updatedAt']
        }
      };
    } catch (error) {
      console.error('Error exporting configuration:', error);
      throw error;
    }
  }
}

module.exports = IndexManager;
