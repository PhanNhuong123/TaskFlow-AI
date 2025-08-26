const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

class PineconeConfig {
  constructor() {
    this.apiKey = process.env.PINECONE_API_KEY;
    this.environment = process.env.PINECONE_ENVIRONMENT;
    // Sử dụng index hiện tại "reportai" thay vì "reports"
    this.indexName = process.env.PINECONE_INDEX_NAME || 'reportai';
    this.namespace = process.env.PINECONE_NAMESPACE || 'mvp';
    
    if (!this.apiKey || !this.environment) {
      throw new Error('PINECONE_API_KEY and PINECONE_ENVIRONMENT are required');
    }
    
    this.pinecone = new Pinecone({
      apiKey: this.apiKey
    });
  }

  // Get Pinecone instance
  getClient() {
    return this.pinecone;
  }

  // Get index instance
  getIndex() {
    return this.pinecone.index(this.indexName);
  }

  // Get index name
  getIndexName() {
    return this.indexName;
  }

  // Get namespace
  getNamespace() {
    return this.namespace;
  }

  // Helper method to safely process indexes response
  _safeProcessIndexes(response) {
    let indexes = [];
    
    if (response && response.indexes && Array.isArray(response.indexes)) {
      indexes = response.indexes;
    } else if (Array.isArray(response)) {
      indexes = response;
    } else if (response && typeof response === 'object') {
      const indexArray = Object.values(response);
      if (Array.isArray(indexArray)) {
        indexes = indexArray;
      }
    }
    
    return indexes;
  }

  // Check if index exists
  async indexExists() {
    try {
      // Sử dụng listIndexes() và xử lý response một cách an toàn
      const response = await this.pinecone.listIndexes();
      const indexes = this._safeProcessIndexes(response);
      return indexes.some(index => index.name === this.indexName);
    } catch (error) {
      console.error('Error checking index existence:', error);
      return false;
    }
  }

  // Get index configuration details
  async getIndexConfig() {
    try {
      // Sử dụng listIndexes() và xử lý response một cách an toàn
      const response = await this.pinecone.listIndexes();
      const indexes = this._safeProcessIndexes(response);
      const targetIndex = indexes.find(index => index.name === this.indexName);
      return targetIndex || null;
    } catch (error) {
      console.error('Error getting index config:', error);
      return null;
    }
  }

  // Get index stats
  async getIndexStats() {
    try {
      const index = this.getIndex();
      return await index.describeIndexStats();
    } catch (error) {
      console.error('Error getting index stats:', error);
      throw error;
    }
  }
}

module.exports = PineconeConfig;
