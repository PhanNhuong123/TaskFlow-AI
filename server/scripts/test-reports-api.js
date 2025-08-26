const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
const API_BASE = `${BASE_URL}/api/reports`;

// Test data
const sampleReport = {
  title: 'Test Report - API Testing',
  description: 'This is a test report to validate the reports API endpoints. Testing all CRUD operations and validation.',
  author: 'API Tester',
  severity: 'medium',
  status: 'pending',
  category: 'testing',
  environment: 'development',
  steps: '1. Create report\n2. Update report\n3. Delete report\n4. Search reports',
  expectedBehavior: 'All API endpoints should work correctly with proper validation',
  actualBehavior: 'Testing in progress',
  priority: 'medium',
  assignedTo: 'Developer Team',
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
  tags: ['api', 'testing', 'validation', 'crud']
};

let createdReportId = null;

async function testCreateReport() {
  console.log('\n🧪 Testing POST /api/reports (Create Report)');
  try {
    const response = await axios.post(API_BASE, sampleReport);
    console.log('✅ Create Report - SUCCESS');
    console.log('   Status:', response.status);
    console.log('   Report ID:', response.data.data.report.id);
    console.log('   Message:', response.data.message);
    
    createdReportId = response.data.data.report.id;
    return response.data.data.report;
  } catch (error) {
    console.log('❌ Create Report - FAILED');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    throw error;
  }
}

async function testGetAllReports() {
  console.log('\n🧪 Testing GET /api/reports (Get All Reports)');
  try {
    const response = await axios.get(API_BASE);
    console.log('✅ Get All Reports - SUCCESS');
    console.log('   Status:', response.status);
    console.log('   Data:', response.data.data);
    
    return response.data;
  } catch (error) {
    console.log('❌ Get All Reports - FAILED');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    throw error;
  }
}

async function testGetReportById() {
  if (!createdReportId) {
    console.log('⚠️  Skipping Get Report by ID test - no report created');
    return;
  }
  
  console.log('\n🧪 Testing GET /api/reports/:id (Get Report by ID)');
  try {
    const response = await axios.get(`${API_BASE}/${createdReportId}`);
    console.log('✅ Get Report by ID - SUCCESS');
    console.log('   Status:', response.status);
    console.log('   Report:', response.data.data);
    
    return response.data.data;
  } catch (error) {
    console.log('❌ Get Report by ID - FAILED');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    throw error;
  }
}

async function testUpdateReport() {
  if (!createdReportId) {
    console.log('⚠️  Skipping Update Report test - no report created');
    return;
  }
  
  console.log('\n🧪 Testing PUT /api/reports/:id (Update Report)');
  try {
    const updateData = {
      status: 'in-progress',
      priority: 'high',
      assignedTo: 'Senior Developer',
      description: 'Updated description after testing the update endpoint'
    };
    
    const response = await axios.put(`${API_BASE}/${createdReportId}`, updateData);
    console.log('✅ Update Report - SUCCESS');
    console.log('   Status:', response.status);
    console.log('   Updated Report:', response.data.data.report);
    console.log('   Message:', response.data.message);
    
    return response.data.data.report;
  } catch (error) {
    console.log('❌ Update Report - FAILED');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    throw error;
  }
}

async function testSearchReports() {
  console.log('\n🧪 Testing POST /api/reports/search (Search Reports)');
  try {
    const searchQuery = {
      query: 'API testing validation',
      options: {
        topK: 5
      }
    };
    
    const response = await axios.post(`${API_BASE}/search`, searchQuery);
    console.log('✅ Search Reports - SUCCESS');
    console.log('   Status:', response.status);
    console.log('   Search Results:', response.data.data);
    
    return response.data.data;
  } catch (error) {
    console.log('❌ Search Reports - FAILED');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    throw error;
  }
}

async function testValidationErrors() {
  console.log('\n🧪 Testing Validation Errors');
  
  // Test invalid title (too short)
  try {
    const invalidReport = { ...sampleReport, title: 'Hi' };
    await axios.post(API_BASE, invalidReport);
    console.log('❌ Validation test failed - should have rejected short title');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Validation test passed - rejected short title');
      console.log('   Error details:', error.response.data.details);
    } else {
      console.log('❌ Unexpected error during validation test:', error.message);
    }
  }
  
  // Test invalid severity
  try {
    const invalidReport = { ...sampleReport, severity: 'invalid-severity' };
    await axios.post(API_BASE, invalidReport);
    console.log('❌ Validation test failed - should have rejected invalid severity');
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Validation test passed - rejected invalid severity');
      console.log('   Error details:', error.response.data.details);
    } else {
      console.log('❌ Unexpected error during validation test:', error.message);
    }
  }
}

async function testDeleteReport() {
  if (!createdReportId) {
    console.log('⚠️  Skipping Delete Report test - no report created');
    return;
  }
  
  console.log('\n🧪 Testing DELETE /api/reports/:id (Delete Report)');
  try {
    const response = await axios.delete(`${API_BASE}/${createdReportId}`);
    console.log('✅ Delete Report - SUCCESS');
    console.log('   Status:', response.status);
    console.log('   Message:', response.data.message);
    
    return response.data;
  } catch (error) {
    console.log('❌ Delete Report - FAILED');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Error:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
    throw error;
  }
}

async function runAllTests() {
  console.log('🚀 Starting Reports API Tests');
  console.log('================================');
  
  try {
    // Test all endpoints
    await testCreateReport();
    await testGetAllReports();
    await testGetReportById();
    await testUpdateReport();
    await testSearchReports();
    await testValidationErrors();
    await testDeleteReport();
    
    console.log('\n🎉 All tests completed successfully!');
    console.log('=====================================');
    
  } catch (error) {
    console.log('\n💥 Some tests failed');
    console.log('=====================');
    console.log('Error:', error.message);
  }
}

// Check if server is running
async function checkServerHealth() {
  try {
    const response = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Server is running and healthy');
    return true;
  } catch (error) {
    console.log('❌ Server is not running or not accessible');
    console.log('   Please start the server with: npm run dev');
    return false;
  }
}

// Main execution
async function main() {
  const serverHealthy = await checkServerHealth();
  if (!serverHealthy) {
    process.exit(1);
  }
  
  await runAllTests();
}

// Run tests if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  testCreateReport,
  testGetAllReports,
  testGetReportById,
  testUpdateReport,
  testSearchReports,
  testValidationErrors,
  testDeleteReport,
  runAllTests
};
