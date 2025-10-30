const mongoose = require('mongoose');

class MongoDBConnection {
  constructor() {
    this.connection = null;
  }

  async connect(uri, options = {}) {
    try {
      const defaultOptions = {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        ...options
      };

      this.connection = await mongoose.connect(uri, defaultOptions);

      console.log('MongoDB connected successfully');

      mongoose.connection.on('error', (err) => {
        console.error('MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.log('MongoDB disconnected');
      });

      return this.connection;
    } catch (error) {
      console.error('MongoDB connection failed:', error);
      throw error;
    }
  }

  async disconnect() {
    if (this.connection) {
      await mongoose.disconnect();
      console.log('MongoDB disconnected');
    }
  }

  getConnection() {
    return this.connection;
  }
}

module.exports = new MongoDBConnection();
