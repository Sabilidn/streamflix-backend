const mongoose = require('mongoose');
const config = require('./env');

const connectDB = async () => {
  try {
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
    };

    const conn = await mongoose.connect(config.mongoURI, options);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    
    if (error.name === 'MongoServerSelectionError') {
      console.log('💡 Tip: Make sure MongoDB is running or use MongoDB Atlas cloud database');
      console.log('🔗 MongoDB Atlas: https://www.mongodb.com/atlas/database');
    }
    
    // Don't exit process in development to allow for auto-restart
    if (config.nodeEnv === 'production') {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
