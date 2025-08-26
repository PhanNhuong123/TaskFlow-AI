const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const PineconeConfig = require('./config/pinecone');
const IndexManager = require('./utils/index-manager');
const reportsRoutes = require('./routes/reports.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Issue Management System',
    version: '1.0.0'
  });
});

// Pinecone status endpoint
app.get('/api/pinecone/status', async (req, res) => {
  try {
    const pinecone = new PineconeConfig();
    const indexExists = await pinecone.indexExists();
    const stats = indexExists ? await pinecone.getIndexStats() : null;
    
    res.json({
      status: 'connected',
      index: {
        name: pinecone.getIndexName(),
        namespace: pinecone.getNamespace(),
        exists: indexExists,
        stats: stats
      },
      environment: pinecone.environment
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Index management endpoints
app.get('/api/pinecone/index/info', async (req, res) => {
  try {
    const indexManager = new IndexManager();
    const info = await indexManager.getIndexInfo();
    res.json(info);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

app.get('/api/pinecone/index/health', async (req, res) => {
  try {
    const indexManager = new IndexManager();
    const health = await indexManager.checkIndexHealth();
    res.json(health);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

app.get('/api/pinecone/index/validate', async (req, res) => {
  try {
    const indexManager = new IndexManager();
    const validation = await indexManager.validateConfiguration();
    res.json(validation);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

app.get('/api/pinecone/index/recommendations', async (req, res) => {
  try {
    const indexManager = new IndexManager();
    const recommendations = await indexManager.getRecommendations();
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

app.get('/api/pinecone/index/export', async (req, res) => {
  try {
    const indexManager = new IndexManager();
    const exportData = await indexManager.exportConfiguration();
    res.json(exportData);
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Mount API routes
app.use('/api/reports', reportsRoutes);

// Basic API routes
app.get('/api', (req, res) => {
  res.json({
    message: 'Issue Management System API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      pinecone: {
        status: '/api/pinecone/status',
        index: {
          info: '/api/pinecone/index/info',
          health: '/api/pinecone/index/health',
          validate: '/api/pinecone/index/validate',
          recommendations: '/api/pinecone/index/recommendations',
          export: '/api/pinecone/index/export'
        }
      },
      reports: {
        base: '/api/reports',
        create: 'POST /api/reports',
        getAll: 'GET /api/reports',
        getById: 'GET /api/reports/:id',
        update: 'PUT /api/reports/:id',
        delete: 'DELETE /api/reports/:id',
        search: 'POST /api/reports/search'
      },
      search: '/api/search'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Pinecone status: http://localhost:${PORT}/api/pinecone/status`);
  console.log(`🏗️  Index management: http://localhost:${PORT}/api/pinecone/index/info`);
  console.log(`📚 API docs: http://localhost:${PORT}/api`);
});

module.exports = app;
