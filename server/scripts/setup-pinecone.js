#!/usr/bin/env node

const { Pinecone } = require('pinecone-client');
require('dotenv').config();

class PineconeSetup {
  constructor() {
    this.apiKey = process.env.PINECONE_API_KEY;
    this.environment = process.env.PINECONE_ENVIRONMENT;
    this.indexName = process.env.PINECONE_INDEX_NAME || 'reports';
    this.namespace = process.env.PINECONE_NAMESPACE || 'mvp';
    
    if (!this.apiKey || !this.environment) {
      console.error('❌ Error: PINECONE_API_KEY and PINECONE_ENVIRONMENT are required');
      console.log('Please create a .env file with your Pinecone credentials');
      process.exit(1);
    }
    
    this.pinecone = new Pinecone({
      apiKey: this.apiKey,
      environment: this.environment
    });
  }

  async run() {
    console.log('🚀 Pinecone Setup for Issue Management System');
    console.log('==============================================\n');
    
    try {
      // Check existing indexes
      await this.checkExistingIndexes();
      
      // Create index if it doesn't exist
      await this.createIndexIfNeeded();
      
      // Test the setup
      await this.testSetup();
      
      console.log('\n✅ Pinecone setup completed successfully!');
      console.log(`📊 Index: ${this.indexName}`);
      console.log(`🏷️  Namespace: ${this.namespace}`);
      console.log(`🌍 Environment: ${this.environment}`);
      
    } catch (error) {
      console.error('\n❌ Setup failed:', error.message);
      process.exit(1);
    }
  }

  async checkExistingIndexes() {
    console.log('🔍 Checking existing indexes...');
    
    try {
      const indexes = await this.pinecone.listIndexes();
      console.log(`Found ${indexes.length} existing index(es):`);
      
      indexes.forEach(index => {
        console.log(`  - ${index.name} (${index.dimension}d, ${index.metric})`);
      });
      
      const targetIndex = indexes.find(index => index.name === this.indexName);
      if (targetIndex) {
        console.log(`\n✅ Index '${this.indexName}' already exists`);
        console.log(`   Dimension: ${targetIndex.dimension}`);
        console.log(`   Metric: ${targetIndex.metric}`);
        console.log(`   Pod Type: ${targetIndex.podType || 'Standard'}`);
      }
      
    } catch (error) {
      console.error('Error checking indexes:', error.message);
      throw error;
    }
  }

  async createIndexIfNeeded() {
    const indexExists = await this.indexExists();
    
    if (indexExists) {
      console.log(`\n📋 Index '${this.indexName}' already exists, skipping creation`);
      return;
    }
    
    console.log(`\n🏗️  Creating index '${this.indexName}'...`);
    
    try {
      // Recommended settings for issue management system
      const indexConfig = {
        name: this.indexName,
        dimension: 1536, // Compatible with OpenAI text-embedding-ada-002
        metric: 'cosine', // Better for semantic similarity
        podType: 'p1.x1', // Starter pod type, can be upgraded later
        metadataConfig: {
          indexed: [
            'reportId',    // Unique identifier for fast lookups
            'author',      // Filter by who created the report
            'severity',    // Filter by priority level
            'createdAt',   // Filter by date ranges
            'tags',        // Filter by categorization tags
            'status'       // Filter by current status
          ]
        }
      };
      
      console.log('Index configuration:');
      console.log(`  - Dimension: ${indexConfig.dimension} (OpenAI text-embedding-ada-002 compatible)`);
      console.log(`  - Metric: ${indexConfig.metric} (optimal for semantic similarity)`);
      console.log(`  - Pod Type: ${indexConfig.podType} (starter pod, ~$70/month)`);
      console.log(`  - Indexed Metadata Fields: ${indexConfig.metadataConfig.indexed.join(', ')}`);
      console.log('  - Non-indexed fields: title, description, category, environment, steps, expectedBehavior, actualBehavior, priority, assignedTo, dueDate, updatedAt');
      
      await this.pinecone.createIndex(indexConfig);
      console.log(`✅ Index '${this.indexName}' created successfully`);
      
      // Wait for index to be ready
      console.log('⏳ Waiting for index to be ready...');
      await this.waitForIndexReady();
      
    } catch (error) {
      console.error('Error creating index:', error.message);
      throw error;
    }
  }

  async indexExists() {
    try {
      const indexes = await this.pinecone.listIndexes();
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

  async testSetup() {
    console.log('\n🧪 Testing Pinecone setup...');
    
    try {
      const index = this.pinecone.index(this.indexName);
      
      // Test upsert
      console.log('  - Testing upsert...');
      const testVector = {
        id: 'test-001',
        values: new Array(1536).fill(0.1), // Simple test vector
        metadata: {
          reportId: 'test-report-001',
          author: 'system',
          severity: 'low',
          createdAt: new Date().toISOString(),
          tags: ['test', 'setup'],
          status: 'pending'
        }
      };
      
      await index.upsert([testVector], { namespace: this.namespace });
      console.log('    ✅ Upsert successful');
      
      // Test query
      console.log('  - Testing query...');
      const queryResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 1,
        namespace: this.namespace,
        includeMetadata: true
      });
      
      if (queryResult.matches && queryResult.matches.length > 0) {
        console.log('    ✅ Query successful');
        console.log(`    📝 Found ${queryResult.matches.length} match(es)`);
      } else {
        console.log('    ⚠️  Query returned no results (this might be normal)');
      }
      
      // Clean up test data
      console.log('  - Cleaning up test data...');
      await index.deleteOne('test-001', { namespace: this.namespace });
      console.log('    ✅ Test data cleaned up');
      
    } catch (error) {
      console.error('  ❌ Test failed:', error.message);
      throw error;
    }
  }
}

// Run setup if this script is executed directly
if (require.main === module) {
  const setup = new PineconeSetup();
  setup.run().catch(console.error);
}

module.exports = PineconeSetup;
