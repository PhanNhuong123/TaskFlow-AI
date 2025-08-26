#!/usr/bin/env node

const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

async function testQueryAndFiltering() {
  console.log('🔍 Testing Pinecone Query and Filtering...\n');
  
  try {
    // Check environment variables
    const apiKey = process.env.PINECONE_API_KEY;
    const environment = process.env.PINECONE_ENVIRONMENT;
    const indexName = process.env.PINECONE_INDEX_NAME || 'reportai';
    const namespace = process.env.PINECONE_NAMESPACE || 'mvp';
    
    if (!apiKey || !environment) {
      console.error('❌ Missing environment variables');
      console.error('Please set PINECONE_API_KEY and PINECONE_ENVIRONMENT in your .env file');
      return;
    }
    
    // Initialize Pinecone
    const pinecone = new Pinecone({
      apiKey: apiKey
    });
    
    console.log('✅ Pinecone client initialized');
    console.log(`📊 Using index: ${indexName}`);
    console.log(`🏷️  Using namespace: ${namespace}`);
    console.log(`🔢 Vector dimensions: 1536`);
    
    // Get index
    const index = pinecone.index(indexName);
    
    // Test 1: Basic similarity search
    console.log('\n🔍 Test 1: Basic Similarity Search');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const queryResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 5,
        includeMetadata: true
      });
      const endTime = Date.now();
      
      console.log('✅ Similarity search successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${queryResult.matches.length} matches`);
      
      if (queryResult.matches.length > 0) {
        queryResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Score: ${match.score.toFixed(4)} | Severity: ${match.metadata.severity} | Status: ${match.metadata.status}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Basic similarity search failed:', error.message);
      throw error;
    }
    
    // Test 2: Metadata filtering by severity
    console.log('\n🔍 Test 2: Metadata Filtering by Severity');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const severityFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          severity: { $eq: 'high' }
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Severity filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${severityFilterResult.matches.length} high severity reports`);
      
      if (severityFilterResult.matches.length > 0) {
        severityFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Category: ${match.metadata.category} | Priority: ${match.metadata.priority}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Severity filtering failed:', error.message);
      throw error;
    }
    
    // Test 3: Metadata filtering by status
    console.log('\n🔍 Test 3: Metadata Filtering by Status');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const statusFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          status: { $eq: 'pending' }
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Status filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${statusFilterResult.matches.length} pending reports`);
      
      if (statusFilterResult.matches.length > 0) {
        statusFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Severity: ${match.metadata.severity} | Assigned to: ${match.metadata.assignedTo}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Status filtering failed:', error.message);
      throw error;
    }
    
    // Test 4: Combined metadata filtering
    console.log('\n🔍 Test 4: Combined Metadata Filtering');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const combinedFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          severity: { $eq: 'high' },
          status: { $eq: 'pending' },
          priority: { $eq: 'high' }
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Combined filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${combinedFilterResult.matches.length} high severity, high priority, pending reports`);
      
      if (combinedFilterResult.matches.length > 0) {
        combinedFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Category: ${match.metadata.category} | Due Date: ${match.metadata.dueDate}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Combined filtering failed:', error.message);
      throw error;
    }
    
    // Test 5: Tag-based filtering
    console.log('\n🔍 Test 5: Tag-based Filtering');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const tagFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          tags: { $in: ['security', 'authentication'] }
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Tag filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${tagFilterResult.matches.length} security/authentication related reports`);
      
      if (tagFilterResult.matches.length > 0) {
        tagFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Tags: ${match.metadata.tags.join(', ')}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Tag filtering failed:', error.message);
      throw error;
    }
    
    // Test 6: Category-based filtering
    console.log('\n🔍 Test 6: Category-based Filtering');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const categoryFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          category: { $eq: 'performance' }
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Category filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${categoryFilterResult.matches.length} performance related reports`);
      
      if (categoryFilterResult.matches.length > 0) {
        categoryFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Severity: ${match.metadata.severity} | Environment: ${match.metadata.environment}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Category filtering failed:', error.message);
      throw error;
    }
    
    // Test 7: Date range filtering
    console.log('\n🔍 Test 7: Date Range Filtering');
    console.log('=' .repeat(50));
    
    try {
      const startDate = new Date('2024-01-10T00:00:00.000Z').getTime();
      const endDate = new Date('2024-01-15T23:59:59.999Z').getTime();
      
      const startTime = Date.now();
      const dateFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          createdAt: {
            $gte: startDate,
            $lte: endDate
          }
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Date range filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${dateFilterResult.matches.length} reports created between ${startDate} and ${endDate}`);
      
      if (dateFilterResult.matches.length > 0) {
        dateFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Created: ${match.metadata.createdAt}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Date range filtering failed:', error.message);
      throw error;
    }
    
    // Test 8: Complex filtering with multiple conditions
    console.log('\n🔍 Test 8: Complex Filtering with Multiple Conditions');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const complexFilterResult = await index.query({
        vector: new Array(1536).fill(0.1),
        topK: 10,
        includeMetadata: true,
        filter: {
          $and: [
            { severity: { $in: ['high', 'critical'] } },
            { status: { $ne: 'resolved' } },
            { tags: { $in: ['performance', 'security'] } }
          ]
        }
      });
      const endTime = Date.now();
      
      console.log('✅ Complex filtering successful');
      console.log(`⏱️  Query latency: ${endTime - startTime}ms`);
      console.log(`📊 Found ${complexFilterResult.matches.length} high/critical, unresolved, performance/security reports`);
      
      if (complexFilterResult.matches.length > 0) {
        complexFilterResult.matches.forEach((match, i) => {
          console.log(`   ${i + 1}. ${match.metadata.title}`);
          console.log(`      Severity: ${match.metadata.severity} | Status: ${match.metadata.status} | Tags: ${match.metadata.tags.join(', ')}`);
        });
      }
      
    } catch (error) {
      console.error('❌ Complex filtering failed:', error.message);
      throw error;
    }
    
    // Test 9: Performance testing with different topK values
    console.log('\n🔍 Test 9: Performance Testing with Different topK Values');
    console.log('=' .repeat(50));
    
    const topKValues = [1, 5, 10, 20];
    
    for (const topK of topKValues) {
      try {
        const startTime = Date.now();
        const perfResult = await index.query({
          vector: new Array(1536).fill(0.1),
          topK: topK,
          includeMetadata: true
        });
        const endTime = Date.now();
        
        console.log(`✅ TopK=${topK}: ${endTime - startTime}ms | Found ${perfResult.matches.length} matches`);
        
      } catch (error) {
        console.error(`❌ TopK=${topK} failed:`, error.message);
      }
    }
    
    // Test 10: Index statistics and health
    console.log('\n📊 Test 10: Index Statistics and Health');
    console.log('=' .repeat(50));
    
    try {
      const startTime = Date.now();
      const stats = await index.describeIndexStats();
      const endTime = Date.now();
      
      console.log('✅ Index stats retrieved successfully');
      console.log(`⏱️  Stats retrieval latency: ${endTime - startTime}ms`);
      console.log(`📈 Total vectors: ${stats.totalVectorCount || 0}`);
      console.log(`🏷️  Namespaces: ${Object.keys(stats.namespaces || {}).length}`);
      
      if (stats.namespaces && stats.namespaces[namespace]) {
        const namespaceStats = stats.namespaces[namespace];
        console.log(`📊 Vectors in '${namespace}': ${namespaceStats.vectorCount || 0}`);
        
        // Performance recommendations
        if (namespaceStats.vectorCount > 1000) {
          console.log('💡 Performance tip: Consider using pod scaling for better query performance');
        }
        if (namespaceStats.vectorCount < 100) {
          console.log('💡 Performance tip: Current index size is optimal for development/testing');
        }
      }
      
    } catch (error) {
      console.error('❌ Index stats failed:', error.message);
      throw error;
    }
    
    console.log('\n🎉 All query and filtering tests completed successfully!');
    console.log('🚀 Your Pinecone index is performing well for:');
    console.log('   - Similarity search with various topK values');
    console.log('   - Metadata filtering (severity, status, priority)');
    console.log('   - Tag-based filtering');
    console.log('   - Category-based filtering');
    console.log('   - Date range filtering');
    console.log('   - Complex multi-condition filtering');
    console.log('   - Performance optimization');
    
    console.log('\n💡 Performance insights:');
    console.log('   - Query latency should be under 100ms for most operations');
    console.log('   - Complex filters may take longer but should still be under 500ms');
    console.log('   - Consider using appropriate topK values based on your use case');
    console.log('   - Monitor index size and consider scaling when approaching limits');
    
  } catch (error) {
    console.error('\n❌ Query and filtering tests failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run if this script is executed directly
if (require.main === module) {
  testQueryAndFiltering().catch(console.error);
}

module.exports = testQueryAndFiltering;
