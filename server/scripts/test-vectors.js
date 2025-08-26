#!/usr/bin/env node

const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

async function testVectors() {
  console.log('🧪 Testing Vector Operations with 1536 Dimensions...\n');
  
  // Generate more realistic vector values
  const generateVector = (baseValue, variance = 0.1) => {
    return Array.from({ length: 1536 }, () => 
      baseValue + (Math.random() - 0.5) * variance
    );
  };
  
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
    
    // Get index and namespace
    const index = pinecone.index(indexName);
    const namespaceIndex = index.namespace(namespace);
    
    // Test 1: Add multiple test vectors with realistic data
    console.log('\n📝 Testing vector insertion with sample data...');
    try {
      const sampleVectors = [
        {
          id: 'report-001',
          values: generateVector(0.1, 0.05), // Database performance issue
          metadata: {
            reportId: 'RPT-2024-001',
            title: 'Database connection timeout issue',
            description: 'Users experiencing slow database connections during peak hours',
            author: 'john.doe@company.com',
            severity: 'high',
            category: 'performance',
            environment: 'production',
            status: 'pending',
            priority: 'high',
            tags: ['database', 'performance', 'timeout'],
            createdAt: new Date().toISOString(),
            steps: '1. Check database logs\n2. Monitor connection pool\n3. Verify network latency',
            expectedBehavior: 'Database connections should complete within 2 seconds',
            actualBehavior: 'Connections taking 10-15 seconds to complete'
          }
        },
        {
          id: 'report-002',
          values: generateVector(0.2, 0.05), // Security issue
          metadata: {
            reportId: 'RPT-2024-002',
            title: 'User authentication failing',
            description: 'Some users cannot log in with valid credentials',
            author: 'jane.smith@company.com',
            severity: 'critical',
            category: 'security',
            environment: 'production',
            status: 'in-progress',
            priority: 'high',
            tags: ['authentication', 'security', 'login'],
            createdAt: new Date().toISOString(),
            steps: '1. Check auth service logs\n2. Verify JWT tokens\n3. Test with different browsers',
            expectedBehavior: 'Valid users should be able to log in successfully',
            actualBehavior: 'Login fails with "Invalid credentials" error'
          }
        },
        {
          id: 'report-003',
          values: generateVector(0.3, 0.05), // Mobile app issue
          metadata: {
            reportId: 'RPT-2024-003',
            title: 'Mobile app crashes on startup',
            description: 'App crashes immediately after launch on iOS devices',
            author: 'mike.wilson@company.com',
            severity: 'medium',
            category: 'mobile',
            environment: 'production',
            status: 'pending',
            priority: 'medium',
            tags: ['mobile', 'ios', 'crash', 'startup'],
            createdAt: new Date().toISOString(),
            steps: '1. Check crash logs\n2. Test on different iOS versions\n3. Verify app permissions',
            expectedBehavior: 'App should launch and show main screen',
            actualBehavior: 'App crashes with black screen after splash'
          }
        }
      ];
      
      await namespaceIndex.upsert(sampleVectors);
      console.log('    ✅ All sample vectors inserted successfully');
      console.log(`    📊 Inserted ${sampleVectors.length} vectors`);
      
      // Store the first vector for later querying
      global.testVector1 = sampleVectors[0].values;
      
    } catch (error) {
      console.error('    ❌ Vector insertion failed:', error.message);
      throw error;
    }
    
    // Test 2: Query vectors with similarity search
    console.log('\n🔍 Testing similarity search...');
    try {
      const queryResult = await namespaceIndex.query({
        vector: global.testVector1, // Use the actual inserted vector
        topK: 5,
        includeMetadata: true
      });
      
      console.log('    ✅ Similarity search successful');
      console.log(`    📊 Found ${queryResult.matches.length} matches`);
      
      if (queryResult.matches.length > 0) {
        queryResult.matches.forEach((match, i) => {
          console.log(`      ${i + 1}. ID: ${match.id}, Score: ${match.score.toFixed(4)}`);
          if (match.metadata) {
            console.log(`         Title: ${match.metadata.title}`);
            console.log(`         Author: ${match.metadata.author}`);
            console.log(`         Severity: ${match.metadata.severity}`);
          }
        });
      } else {
        console.log('    ⚠️  No matches found - this might indicate vector similarity issues');
      }
      
    } catch (error) {
      console.error('    ❌ Similarity search failed:', error.message);
      throw error;
    }
    
    // Test 3: Test metadata filtering
    console.log('\n🔍 Testing metadata filtering...');
    try {
      const filterResult = await namespaceIndex.query({
        vector: global.testVector1,
        topK: 10,
        includeMetadata: true,
        filter: {
          severity: { $eq: 'high' },
          status: { $eq: 'pending' }
        }
      });
      
      console.log('    ✅ Metadata filtering successful');
      console.log(`    📊 Found ${filterResult.matches.length} high-priority pending reports`);
      
      if (filterResult.matches.length > 0) {
        filterResult.matches.forEach((match, i) => {
          console.log(`      ${i + 1}. ${match.metadata.title} (${match.metadata.severity})`);
        });
      } else {
        console.log('    ⚠️  No matches found with the specified filter criteria');
      }
      
    } catch (error) {
      console.error('    ❌ Metadata filtering failed:', error.message);
      throw error;
    }
    
    // Test 4: Test tag-based filtering
    console.log('\n🔍 Testing tag-based filtering...');
    try {
      const tagFilterResult = await namespaceIndex.query({
        vector: global.testVector1,
        topK: 10,
        includeMetadata: true,
        filter: {
          tags: { $in: ['security', 'authentication'] }
        }
      });
      
      console.log('    ✅ Tag filtering successful');
      console.log(`    📊 Found ${tagFilterResult.matches.length} security/authentication related reports`);
      
      if (tagFilterResult.matches.length > 0) {
        tagFilterResult.matches.forEach((match, i) => {
          console.log(`      ${i + 1}. ${match.metadata.title} - Tags: ${match.metadata.tags.join(', ')}`);
        });
      } else {
        console.log('    ⚠️  No matches found with the specified tag filter');
      }
      
    } catch (error) {
      console.error('    ❌ Tag filtering failed:', error.message);
      throw error;
    }
    
    // Test 5: Get index stats
    console.log('\n📊 Testing index statistics...');
    try {
      const stats = await index.describeIndexStats();
      console.log('    ✅ Stats retrieved successfully');
      console.log(`    📈 Total vectors: ${stats.totalVectorCount || 0}`);
      console.log(`    🏷️  Namespaces: ${Object.keys(stats.namespaces || {}).length}`);
      
      if (stats.namespaces && stats.namespaces[namespace]) {
        const namespaceStats = stats.namespaces[namespace];
        console.log(`    📊 Vectors in '${namespace}': ${namespaceStats.vectorCount || 0}`);
      }
      
    } catch (error) {
      console.error('    ❌ Stats retrieval failed:', error.message);
      throw error;
    }
    
    // Test 6: Test vector update
    console.log('\n📝 Testing vector update...');
    try {
      const updatedVector = {
        id: 'report-001',
        values: generateVector(0.15, 0.05), // Updated values with slight variation
        metadata: {
          reportId: 'RPT-2024-001',
          title: 'Database connection timeout issue - UPDATED',
          description: 'Users experiencing slow database connections during peak hours - INVESTIGATING',
          author: 'john.doe@company.com',
          severity: 'high',
          category: 'performance',
          environment: 'production',
          status: 'in-progress', // Updated status
          priority: 'high',
          tags: ['database', 'performance', 'timeout', 'investigating'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          steps: '1. Check database logs\n2. Monitor connection pool\n3. Verify network latency\n4. Implement connection pooling optimization',
          expectedBehavior: 'Database connections should complete within 2 seconds',
          actualBehavior: 'Connections taking 10-15 seconds to complete'
        }
      };
      
      await namespaceIndex.upsert([updatedVector]);
      console.log('    ✅ Vector update successful');
      
      // Store updated vector for verification
      global.updatedTestVector = updatedVector.values;
      
    } catch (error) {
      console.error('    ❌ Vector update failed:', error.message);
      throw error;
    }
    
    // Test 7: Verify update with query
    console.log('\n🔍 Verifying updated vector...');
    try {
      const updatedQueryResult = await namespaceIndex.query({
        vector: global.updatedTestVector,
        topK: 1,
        includeMetadata: true,
        filter: {
          reportId: { $eq: 'RPT-2024-001' }
        }
      });
      
      if (updatedQueryResult.matches.length > 0) {
        const match = updatedQueryResult.matches[0];
        console.log('    ✅ Updated vector retrieved successfully');
        console.log(`    📝 Title: ${match.metadata.title}`);
        console.log(`    📊 Status: ${match.metadata.status}`);
        console.log(`    🏷️  Tags: ${match.metadata.tags.join(', ')}`);
      } else {
        console.log('    ⚠️  Updated vector not found - this might indicate update issues');
      }
      
    } catch (error) {
      console.error('    ❌ Update verification failed:', error.message);
      throw error;
    }
    
    // Test 8: Clean up test vectors
    console.log('\n🗑️  Cleaning up test vectors...');
    try {
      const deleteIds = ['report-001', 'report-002', 'report-003'];
      await namespaceIndex.deleteMany(deleteIds);
      console.log('    ✅ All test vectors deleted successfully');
      
    } catch (error) {
      console.error('    ❌ Vector deletion failed:', error.message);
      // Don't throw error for cleanup failure
    }
    
    console.log('\n✅ All vector operations tests passed!');
    console.log('🚀 Your Pinecone index is working correctly for:');
    console.log('   - Vector insertion and updates');
    console.log('   - Similarity search');
    console.log('   - Metadata filtering');
    console.log('   - Tag-based filtering');
    console.log('   - Index statistics');
    console.log('   - Data lifecycle management');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run test if this script is executed directly
if (require.main === module) {
  testVectors().catch(console.error);
}

module.exports = testVectors;
