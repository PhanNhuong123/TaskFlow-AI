#!/usr/bin/env node

const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

async function upsertSampleData() {
  console.log('📝 Upserting Sample Data to Pinecone...\n');
  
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
    
    // Sample data with realistic issue reports
    const sampleReports = [
      {
        id: 'report-001',
        values: generateRandomVector(1536, 0.1, 0.2),
        metadata: {
          reportId: 'RPT-2024-001',
          title: 'Database connection timeout during peak hours',
          description: 'Users experiencing slow database connections and timeouts during business hours (9 AM - 5 PM). This affects all major features including user authentication, data retrieval, and report generation.',
          author: 'john.doe@company.com',
          severity: 'high',
          category: 'performance',
          environment: 'production',
          status: 'pending',
          priority: 'high',
          tags: ['database', 'performance', 'timeout', 'scalability'],
          createdAt: '2024-01-15T08:00:00.000Z',
          steps: '1. Check database connection pool settings\n2. Monitor database server resources\n3. Analyze slow query logs\n4. Implement connection pooling optimization\n5. Add database load balancing',
          expectedBehavior: 'Database connections should complete within 2 seconds under normal load',
          actualBehavior: 'Connections taking 10-15 seconds during peak hours, some timing out after 30 seconds',
          assignedTo: 'database-team',
          dueDate: '2024-01-22T17:00:00.000Z'
        }
      },
      {
        id: 'report-002',
        values: generateRandomVector(1536, 0.2, 0.3),
        metadata: {
          reportId: 'RPT-2024-002',
          title: 'User authentication failing for specific user groups',
          description: 'Users in the "Premium" and "Enterprise" tiers are experiencing authentication failures. The issue appears to be related to JWT token validation and session management.',
          author: 'jane.smith@company.com',
          severity: 'critical',
          category: 'security',
          environment: 'production',
          status: 'in-progress',
          priority: 'high',
          tags: ['authentication', 'security', 'jwt', 'premium-users', 'session'],
          createdAt: '2024-01-14T14:30:00.000Z',
          steps: '1. Check auth service logs for error patterns\n2. Verify JWT token structure and expiration\n3. Test with different browsers and devices\n4. Review recent auth service deployments\n5. Implement additional logging for debugging',
          expectedBehavior: 'All users should be able to authenticate successfully with valid credentials',
          actualBehavior: 'Premium and Enterprise users receive "Invalid credentials" error despite correct password',
          assignedTo: 'security-team',
          dueDate: '2024-01-16T17:00:00.000Z'
        }
      },
      {
        id: 'report-003',
        values: generateRandomVector(1536, 0.3, 0.4),
        metadata: {
          reportId: 'RPT-2024-003',
          title: 'Mobile app crashes on startup for iOS 17+ devices',
          description: 'Mobile application crashes immediately after launch on devices running iOS 17 and iOS 17.1. The crash occurs during the app initialization phase, before the main screen is displayed.',
          author: 'mike.wilson@company.com',
          severity: 'medium',
          category: 'mobile',
          environment: 'production',
          status: 'pending',
          priority: 'medium',
          tags: ['mobile', 'ios', 'crash', 'startup', 'ios17'],
          createdAt: '2024-01-13T16:45:00.000Z',
          steps: '1. Check crash logs from affected devices\n2. Test on different iOS versions (17.0, 17.1, 17.2)\n3. Verify app permissions and entitlements\n4. Review recent app store updates\n5. Test with different device models',
          expectedBehavior: 'App should launch successfully and display the main screen on all supported iOS versions',
          actualBehavior: 'App crashes with black screen after splash screen, returns to home screen',
          assignedTo: 'mobile-team',
          dueDate: '2024-01-20T17:00:00.000Z'
        }
      },
      {
        id: 'report-004',
        values: generateRandomVector(1536, 0.4, 0.5),
        metadata: {
          reportId: 'RPT-2024-004',
          title: 'API rate limiting too aggressive for legitimate users',
          description: 'Legitimate users are being blocked by API rate limiting when making normal requests. The current limits (100 requests per minute) are too restrictive for power users and bulk operations.',
          author: 'sarah.johnson@company.com',
          severity: 'medium',
          category: 'api',
          environment: 'production',
          status: 'pending',
          priority: 'medium',
          tags: ['api', 'rate-limiting', 'user-experience', 'bulk-operations'],
          createdAt: '2024-01-12T11:20:00.000Z',
          steps: '1. Analyze current rate limiting configuration\n2. Review user request patterns and usage\n3. Implement dynamic rate limiting based on user tier\n4. Add rate limit headers to API responses\n5. Create rate limit monitoring dashboard',
          expectedBehavior: 'Users should be able to make reasonable numbers of API calls without being blocked',
          actualBehavior: 'Users are blocked after 100 requests per minute, even for legitimate bulk operations',
          assignedTo: 'api-team',
          dueDate: '2024-01-19T17:00:00.000Z'
        }
      },
      {
        id: 'report-005',
        values: generateRandomVector(1536, 0.5, 0.6),
        metadata: {
          reportId: 'RPT-2024-005',
          title: 'Email notifications not being sent to some users',
          description: 'Email notifications for important system events are not being delivered to users with certain email providers (Gmail, Outlook). This affects critical alerts and status updates.',
          author: 'david.brown@company.com',
          severity: 'medium',
          category: 'notifications',
          environment: 'production',
          status: 'in-progress',
          priority: 'medium',
          tags: ['email', 'notifications', 'gmail', 'outlook', 'delivery'],
          createdAt: '2024-01-11T09:15:00.000Z',
          steps: '1. Check email service logs and delivery status\n2. Verify email provider configurations (SPF, DKIM, DMARC)\n3. Test with different email providers\n4. Review email service provider settings\n5. Implement email delivery monitoring',
          expectedBehavior: 'All users should receive email notifications for important system events',
          actualBehavior: 'Users with Gmail and Outlook accounts are not receiving notifications',
          assignedTo: 'devops-team',
          dueDate: '2024-01-18T17:00:00.000Z'
        }
      },
      {
        id: 'report-006',
        values: generateRandomVector(1536, 0.6, 0.7),
        metadata: {
          reportId: 'RPT-2024-006',
          title: 'Search functionality returning irrelevant results',
          description: 'The global search feature is returning results that are not relevant to the search query. This affects user productivity and makes it difficult to find specific information.',
          author: 'lisa.chen@company.com',
          severity: 'low',
          category: 'search',
          environment: 'production',
          status: 'pending',
          priority: 'low',
          tags: ['search', 'relevance', 'user-experience', 'algorithms'],
          createdAt: '2024-01-10T15:30:00.000Z',
          steps: '1. Analyze search algorithm and ranking factors\n2. Review search query logs and user feedback\n3. Test with various search terms and scenarios\n4. Implement search result relevance scoring\n5. Add search analytics and monitoring',
          expectedBehavior: 'Search should return relevant results based on the query terms',
          actualBehavior: 'Search returns many irrelevant results, making it hard to find specific information',
          assignedTo: 'search-team',
          dueDate: '2024-01-25T17:00:00.000Z'
        }
      },
      {
        id: 'report-007',
        values: generateRandomVector(1536, 0.7, 0.8),
        metadata: {
          reportId: 'RPT-2024-007',
          title: 'Dashboard loading slowly on mobile devices',
          description: 'The main dashboard takes 8-12 seconds to load on mobile devices, significantly longer than the desktop version. This affects user experience and productivity for mobile users.',
          author: 'robert.garcia@company.com',
          severity: 'low',
          category: 'performance',
          environment: 'production',
          status: 'pending',
          priority: 'low',
          tags: ['dashboard', 'mobile', 'performance', 'loading', 'user-experience'],
          createdAt: '2024-01-09T13:45:00.000Z',
          steps: '1. Profile dashboard loading performance on mobile\n2. Optimize image and asset loading\n3. Implement lazy loading for dashboard components\n4. Add mobile-specific performance optimizations\n5. Test on various mobile devices and networks',
          expectedBehavior: 'Dashboard should load within 3-5 seconds on mobile devices',
          actualBehavior: 'Dashboard takes 8-12 seconds to load on mobile, causing user frustration',
          assignedTo: 'frontend-team',
          dueDate: '2024-01-23T17:00:00.000Z'
        }
      },
      {
        id: 'report-008',
        values: generateRandomVector(1536, 0.8, 0.9),
        metadata: {
          reportId: 'RPT-2024-008',
          title: 'Data export feature missing for certain report types',
          description: 'Users cannot export data for "Analytics" and "Custom" report types. The export functionality is only available for basic reports, limiting user capabilities.',
          author: 'emma.davis@company.com',
          severity: 'low',
          category: 'features',
          environment: 'production',
          status: 'pending',
          priority: 'low',
          tags: ['export', 'reports', 'analytics', 'user-requests', 'features'],
          createdAt: '2024-01-08T10:20:00.000Z',
          steps: '1. Review current export functionality implementation\n2. Identify missing export capabilities for Analytics and Custom reports\n3. Design export format for complex report types\n4. Implement export functionality for all report types\n5. Add export format options (CSV, Excel, PDF)',
          expectedBehavior: 'Users should be able to export data from all report types',
          actualBehavior: 'Export is only available for basic reports, not Analytics or Custom reports',
          assignedTo: 'backend-team',
          dueDate: '2024-01-26T17:00:00.000Z'
        }
      }
    ];
    
    console.log(`📝 Preparing to upsert ${sampleReports.length} sample reports...`);
    
    // Upsert all sample reports
    try {
      await index.upsert(sampleReports);
      console.log('✅ All sample reports upserted successfully!');
      console.log(`📊 Total reports in index: ${sampleReports.length}`);
      
      // Display summary of upserted reports
      console.log('\n📋 Summary of upserted reports:');
      sampleReports.forEach((report, index) => {
        console.log(`   ${index + 1}. ${report.metadata.title} (${report.metadata.severity})`);
      });
      
    } catch (error) {
      console.error('❌ Failed to upsert sample reports:', error.message);
      throw error;
    }
    
    // Verify data was inserted by checking index stats
    console.log('\n📊 Verifying data insertion...');
    try {
      const stats = await index.describeIndexStats();
      console.log('✅ Index stats retrieved successfully');
      console.log(`📈 Total vectors: ${stats.totalVectorCount || 0}`);
      
      if (stats.namespaces && stats.namespaces[namespace]) {
        const namespaceStats = stats.namespaces[namespace];
        console.log(`📊 Vectors in '${namespace}': ${namespaceStats.vectorCount || 0}`);
        
        if (namespaceStats.vectorCount >= sampleReports.length) {
          console.log('✅ Data verification successful - all reports are in the index');
        } else {
          console.log('⚠️  Data verification incomplete - some reports may be missing');
        }
      }
      
    } catch (error) {
      console.error('❌ Failed to verify data insertion:', error.message);
      throw error;
    }
    
    console.log('\n🎉 Sample data upsert completed successfully!');
    console.log('🚀 Your Pinecone index now contains realistic sample data for testing.');
    console.log('\n💡 Next steps:');
    console.log('   1. Run "npm run test-vectors" to test querying and filtering');
    console.log('   2. Test similarity search with different vectors');
    console.log('   3. Experiment with metadata filtering');
    console.log('   4. Test tag-based queries');
    
  } catch (error) {
    console.error('\n❌ Sample data upsert failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Helper function to generate random vectors
function generateRandomVector(dimensions, minValue, maxValue) {
  const vector = [];
  for (let i = 0; i < dimensions; i++) {
    vector.push(Math.random() * (maxValue - minValue) + minValue);
  }
  return vector;
}

// Run if this script is executed directly
if (require.main === module) {
  upsertSampleData().catch(console.error);
}

module.exports = upsertSampleData;
