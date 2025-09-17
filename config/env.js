// Environment configuration
require('dotenv').config();

const config = {
  // Server
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/streamflix',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  
  // Frontend
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // File Upload
  uploadPath: process.env.UPLOAD_PATH || './uploads',
  maxFileSize: process.env.MAX_FILE_SIZE || 10485760, // 10MB
  
  // Rate Limiting
  rateLimitWindow: process.env.RATE_LIMIT_WINDOW || 15,
  rateLimitMax: process.env.RATE_LIMIT_MAX || 100,
  
  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
  logFile: process.env.LOG_FILE || './logs/app.log'
};

// Validation
if (!config.jwtSecret || config.jwtSecret === 'your-super-secret-jwt-key-change-in-production') {
  console.warn('⚠️  WARNING: Using default JWT secret. Please set JWT_SECRET in production!');
}

if (config.mongoURI.includes('localhost') || config.mongoURI.includes('127.0.0.1')) {
  console.warn('⚠️  WARNING: Using local MongoDB. For production, use MongoDB Atlas or cloud database.');
}

module.exports = config;
