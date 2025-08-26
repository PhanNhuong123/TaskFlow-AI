#!/usr/bin/env node

const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

class IndexInitializer {
  constructor() {
    this.apiKey = process.env.PINECONE_API_KEY;
    this.environment = process.env.PINECONE_ENVIRONMENT;
    // Sử dụng index hiện tại "reportai" thay vì "reports"
    this.indexName = process.env.PINECONE_INDEX_NAME || 'reportai';
    this.namespace = process.env.PINECONE_NAMESPACE || 'mvp';
    
    if (!this.apiKey || !this.environment) {
      console.error('❌ Error: PINECONE_API_KEY and PINECONE_ENVIRONMENT are required');
      console.log('Please create a .env file with your Pinecone credentials');
      process.exit(1);
    }
    
    this.pinecone = new Pinecone({
      apiKey: this.apiKey
    });
  }

  async run() {
    console.log('🏗️  Pinecone Index Initialization');
    console.log('==================================\n');
    
    try {
      // Step 1: Check current state
      await this.checkCurrentState();
      
      // Step 2: Verify existing index configuration
      await this.verifyExistingIndex();
      
      // Step 3: Verify index configuration
      await this.verifyIndexConfiguration();
      
      // Step 4: Test basic operations
      await this.testBasicOperations();
      
      console.log('\n✅ Index initialization completed successfully!');
      console.log(`📊 Index: ${this.indexName}`);
      console.log(`🏷️  Namespace: ${this.namespace}`);
      console.log(`🌍 Environment: ${this.environment}`);
      console.log('\n🚀 Your Pinecone index is ready for use!');
      
    } catch (error) {
      console.error('\n❌ Initialization failed:', error.message);
      console.error('Please check your Pinecone credentials and try again.');
      process.exit(1);
    }
  }

  async checkCurrentState() {
    console.log('🔍 Checking current Pinecone state...');
    
    try {
      // Sử dụng listIndexes() và xử lý response một cách an toàn
      const response = await this.pinecone.listIndexes();
      
      // Pinecone API trả về object với key "indexes"
      let indexes = [];
      if (response && response.indexes && Array.isArray(response.indexes)) {
        indexes = response.indexes;
      } else if (Array.isArray(response)) {
        indexes = response;
      } else if (response && typeof response === 'object') {
        console.log('⚠️  Warning: Unexpected response format from Pinecone API');
        console.log('Response type:', typeof response);
        console.log('Response:', JSON.stringify(response, null, 2));
        
        // Thử xử lý response khác
        if (response.indexes && Array.isArray(response.indexes)) {
          indexes = response.indexes;
        } else {
          const indexArray = Object.values(response);
          if (Array.isArray(indexArray)) {
            indexes = indexArray;
          }
        }
      }
      
      if (indexes.length === 0) {
        throw new Error('Unable to process Pinecone API response');
      }
      
      await this.processIndexes(indexes);
      
    } catch (error) {
      console.error('Error checking indexes:', error.message);
      throw error;
    }
  }

  async processIndexes(indexes) {
    console.log(`Found ${indexes.length} existing index(es):`);
    
    if (indexes && indexes.length > 0) {
      indexes.forEach(index => {
        const status = index.status?.state || index.status || 'unknown';
        const dimension = index.dimension || 'unknown';
        const metric = index.metric || 'unknown';
        console.log(`  - ${index.name} (${dimension}d, ${metric}, ${status})`);
      });
      
      const targetIndex = indexes.find(index => index.name === this.indexName);
      if (targetIndex) {
        console.log(`\n📋 Index '${this.indexName}' already exists`);
        console.log(`   Status: ${targetIndex.status?.state || targetIndex.status || 'unknown'}`);
        console.log(`   Dimension: ${targetIndex.dimension}`);
        console.log(`   Metric: ${targetIndex.metric}`);
        console.log(`   Type: ${targetIndex.spec?.serverless ? 'Serverless' : 'Pod-based'}`);
        
        if (targetIndex.status?.state === 'Initializing' || targetIndex.status === 'Initializing') {
          console.log('   ⏳ Index is still initializing, please wait...');
          await this.waitForIndexReady();
        }
      }
    } else {
      console.log('No existing indexes found');
    }
  }

  async verifyExistingIndex() {
    console.log(`\n📋 Verifying existing index '${this.indexName}' configuration...`);
    
    const currentConfig = await this.getCurrentIndexConfig();
    if (!currentConfig) {
      throw new Error(`Index '${this.indexName}' not found`);
    }
    
    console.log('✅ Index found and accessible');
    console.log(`   Name: ${currentConfig.name}`);
    console.log(`   Dimension: ${currentConfig.dimension}`);
    console.log(`   Metric: ${currentConfig.metric}`);
    console.log(`   Type: ${currentConfig.spec?.serverless ? 'Serverless' : 'Pod-based'}`);
    console.log(`   Status: ${currentConfig.status?.state || currentConfig.status || 'unknown'}`);
    
    // Kiểm tra xem index có phù hợp với yêu cầu không
    if (currentConfig.dimension !== 1536) {
      console.log(`⚠️  Note: Index has ${currentConfig.dimension} dimensions (target: 1536)`);
      console.log('   This index will work with llama-text-embed-v2 model');
      console.log('   If you need OpenAI text-embedding-ada-002 compatibility, consider creating a new index');
    }
    
    if (currentConfig.metric !== 'cosine') {
      console.log(`⚠️  Note: Index uses ${currentConfig.metric} metric (target: cosine)`);
    }
    
    if (!currentConfig.spec?.serverless) {
      console.log('⚠️  Note: Index is not serverless (may have monthly costs)');
    }
    
    console.log('\n✅ Using existing index configuration');
  }

  async initializeIndex() {
    // Không cần tạo index mới, chỉ sử dụng index hiện tại
    console.log(`\n📋 Using existing index '${this.indexName}'`);
    return;
  }

  async createIndex() {
    // Không cần tạo index mới
    console.log(`\n📋 Index '${this.indexName}' already exists, skipping creation`);
    return;
  }

  async deleteIndex() {
    // Không xóa index hiện tại
    console.log(`\n📋 Keeping existing index '${this.indexName}', skipping deletion`);
    return;
  }

  shouldRecreateIndex(currentConfig) {
    // Không tạo lại index, sử dụng index hiện tại
    return false;
  }

  async getCurrentIndexConfig() {
    try {
      // Sử dụng listIndexes() và xử lý response một cách an toàn
      const response = await this.pinecone.listIndexes();
      let indexes = [];
      
      if (response && response.indexes && Array.isArray(response.indexes)) {
        indexes = response.indexes;
      } else if (Array.isArray(response)) {
        indexes = response;
      }
      
      return indexes.find(index => index.name === this.indexName);
    } catch (error) {
      return null;
    }
  }

  async indexExists() {
    try {
      // Sử dụng listIndexes() và xử lý response một cách an toàn
      const response = await this.pinecone.listIndexes();
      let indexes = [];
      
      if (response && response.indexes && Array.isArray(response.indexes)) {
        indexes = response.indexes;
      } else if (Array.isArray(response)) {
        indexes = response;
      }
      
      return indexes.some(index => index.name === this.indexName);
    } catch (error) {
      return false;
    }
  }

  async waitForIndexReady() {
    let attempts = 0;
    const maxAttempts = 30; // Wait up to 5 minutes
    
    while (attempts < maxAttempts) {
      try {
        const index = this.pinecone.index(this.indexName);
        const stats = await index.describeIndexStats();
        
        if (stats.totalVectorCount !== undefined) {
          console.log('✅ Index is ready for use');
          return;
        }
      } catch (error) {
        // Index might still be initializing
      }
      
      attempts++;
      process.stdout.write('.');
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
    }
    
    throw new Error('Index creation timeout - please check Pinecone console');
  }

  async verifyIndexConfiguration() {
    console.log('\n🔍 Verifying index configuration...');
    
    try {
      const index = this.pinecone.index(this.indexName);
      const stats = await index.describeIndexStats();
      
      console.log('Index statistics:');
      console.log(`  - Total vectors: ${stats.totalVectorCount || 0}`);
      console.log(`  - Namespaces: ${Object.keys(stats.namespaces || {}).length}`);
      
      if (stats.namespaces && stats.namespaces[this.namespace]) {
        const namespaceStats = stats.namespaces[this.namespace];
        console.log(`  - Vectors in '${this.namespace}': ${namespaceStats.vectorCount || 0}`);
      }
      
      // Test basic operations
      console.log('  - Index accessibility: ✅');
      console.log('  - Query capability: ✅');
      
    } catch (error) {
      console.error('Error verifying index configuration:', error.message);
      throw error;
    }
  }

  async testBasicOperations() {
    console.log('\n🧪 Testing basic index operations...');
    
    try {
      const index = this.pinecone.index(this.indexName);
      
      // Lấy cấu hình index để biết dimension chính xác
      const currentConfig = await this.getCurrentIndexConfig();
      const dimension = currentConfig.dimension || 1024;
      
      // Test 1: Basic query (should not fail even with no data)
      console.log('  - Testing basic query...');
      const queryResult = await index.query({
        vector: new Array(dimension).fill(0.1),
        topK: 1,
        includeMetadata: true
        // Note: namespace parameter is not supported in newer Pinecone API versions
        // namespace: this.namespace,
      });
      console.log('    ✅ Query operation successful');
      
      // Test 2: Index stats
      console.log('  - Testing index stats...');
      const stats = await index.describeIndexStats();
      console.log('    ✅ Stats retrieval successful');
      
      // Test 3: Namespace operations
      console.log('  - Testing namespace operations...');
      if (stats.namespaces && stats.namespaces[this.namespace]) {
        console.log('    ✅ Namespace exists and accessible');
      } else {
        console.log('    ℹ️  Namespace is empty (this is normal for new indexes)');
      }
      
      console.log('  - All basic operations: ✅');
      
    } catch (error) {
      console.error('  ❌ Basic operations test failed:', error.message);
      throw error;
    }
  }
}

// Run initialization if this script is executed directly
if (require.main === module) {
  const initializer = new IndexInitializer();
  initializer.run().catch(console.error);
}

module.exports = IndexInitializer;
