import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/database';
import documentRoutes from './routes/documentRoutes';
import verificationRoutes from './routes/verificationRoutes';
import enhancedDocumentRoutes from './routes/enhancedDocumentRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/documents', enhancedDocumentRoutes); // Use enhanced routes
app.use('/api/documents/legacy', documentRoutes); // Keep old routes for backward compatibility
app.use('/api/verification', verificationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'KYC Backend is running',
    services: {
      node_backend: 'healthy',
      python_service: process.env.PYTHON_SERVICE_URL || 'http://localhost:8000'
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'KYC Document Verification API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      document_upload: '/api/documents/upload',
      document_validate: '/api/documents/validate',
      document_list: '/api/documents/list',
      document_requirements: '/api/documents/requirements',
      verification_start: '/api/verification/start',
      verification_status: '/api/verification/status'
    }
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      details: err.message,
      timestamp: new Date().toISOString(),
      request_id: req.headers['x-request-id'] || 'unknown',
    },
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Python AI/ML service expected at: ${process.env.PYTHON_SERVICE_URL || 'http://localhost:8000'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
