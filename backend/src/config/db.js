const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connects to MongoDB using MONGODB_URI, or falls back to mongodb-memory-server
 * when USE_IN_MEMORY_DB=true (useful when no local mongod is installed).
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  let uri = process.env.MONGODB_URI;

  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { launchTimeout: 60000 },
    });
    uri = memoryServer.getUri();
    console.log('Connected to in-memory MongoDB instance');
  }

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected successfully');
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
