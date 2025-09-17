const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logEntry = {
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      userId: req.user ? req.user._id : 'anonymous'
    };

    // Log to console
    console.log(`${logEntry.timestamp} - ${logEntry.method} ${logEntry.url} - ${logEntry.status} - ${logEntry.duration}`);

    // Log to file
    const logFile = path.join(logsDir, `${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n', 'utf8');
  });

  next();
};

// Error logger
const errorLogger = (err, req, res, next) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    error: err.message,
    stack: err.stack,
    ip: req.ip || req.connection.remoteAddress,
    userId: req.user ? req.user._id : 'anonymous'
  };

  // Log error to console
  console.error('ERROR:', errorLog);

  // Log error to file
  const errorFile = path.join(logsDir, 'errors.log');
  fs.appendFileSync(errorFile, JSON.stringify(errorLog) + '\n', 'utf8');

  next(err);
};

module.exports = { logger, errorLogger };
