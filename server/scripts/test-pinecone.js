#!/usr/bin/env node

const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

async function testPinecone() {
  console.log('🧪 Testing Pinecone Connection...\n');
  
  try {
    // Check environment variables
    const apiKey = process.env.PINECONE_API_KEY;
    const environment = process.env.PINECONE_ENVIRONMENT;
    
    if (!apiKey || !environment) {
      console.error('❌ Missing environment variables:');
      console.error('   PINECONE_API_KEY:', apiKey ? '✅ Set' : '❌ Missing');
      console.error('   PINECONE_ENVIRONMENT:', environment ? '✅ Set' : '❌ Missing');
      console.log('\nPlease create a .env file with your Pinecone credentials');
      return;
    }
    
    console.log('✅ Environment variables found');
    console.log('   API Key:', apiKey.substring(0, 8) + '...');
    console.log('   Environment:', environment);
    
    // Initialize Pinecone
    console.log('\n🔌 Initializing Pinecone client...');
    const pinecone = new Pinecone({
      apiKey: apiKey
    });
    console.log('✅ Pinecone client initialized');
    
    // Test listIndexes
    console.log('\n📋 Testing listIndexes API...');
    try {
      const response = await pinecone.listIndexes();
      console.log('✅ listIndexes API call successful');
      console.log('Response type:', typeof response);
      console.log('Response:', JSON.stringify(response, null, 2));
      
      // Xử lý response format mới của Pinecone
      let indexes = [];
      if (response && response.indexes && Array.isArray(response.indexes)) {
        indexes = response.indexes;
        console.log('✅ Response contains "indexes" array');
      } else if (Array.isArray(response)) {
        indexes = response;
        console.log('✅ Response is direct array');
      } else if (response && typeof response === 'object') {
        console.log('⚠️  Response is an object, attempting to extract indexes...');
        const indexArray = Object.values(response);
        if (Array.isArray(indexArray)) {
          indexes = indexArray;
          console.log('✅ Successfully extracted indexes from object');
        }
      }
      
      if (indexes.length > 0) {
        console.log(`\nFound ${indexes.length} index(es):`);
        indexes.forEach((index, i) => {
          const status = index.status?.state || index.status || 'unknown';
          const dimension = index.dimension || 'unknown';
          const metric = index.metric || 'unknown';
          const type = index.spec?.serverless ? 'Serverless' : 'Pod-based';
          console.log(`  ${i + 1}. ${index.name} (${dimension}d, ${metric}, ${type}, ${status})`);
        });
      } else {
        console.log('No indexes found or unable to parse response');
      }
      
    } catch (error) {
      console.error('❌ listIndexes API call failed:', error.message);
      throw error;
    }
    
    console.log('\n✅ All tests passed! Pinecone connection is working.');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run test if this script is executed directly
if (require.main === module) {
  testPinecone().catch(console.error);
}

module.exports = testPinecone;
