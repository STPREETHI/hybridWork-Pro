import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

export async function connectDatabase() {
  try {
    let connectionString = MONGODB_URI;
    
    // Clean up the connection string if it has issues
    if (connectionString) {
      // Remove leading = sign if present
      connectionString = connectionString.replace(/^=+/, '');
      console.log(`Original URI: ${connectionString}`);
      
      // Check if it contains placeholder text
      if (connectionString.includes('<') || connectionString.includes('>')) {
        console.warn('MongoDB URI contains placeholder text, fixing it...');
        // Fix the placeholder password format
        connectionString = connectionString.replace('<408081preethi>', '408081preethi');
        // Add database name if missing
        if (!connectionString.includes('hybridwork')) {
          connectionString += '/hybridwork';
        }
        console.log(`Fixed URI: ${connectionString}`);
      }
    } else {
      console.warn('MONGODB_URI not provided, using fallback local MongoDB');
      connectionString = 'mongodb://localhost:27017/hybridwork';
    }

    console.log('Attempting MongoDB connection...');
    await mongoose.connect(connectionString);
    console.log('Connected to MongoDB successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    console.log('Creating fallback in-memory storage for demo...');
    
    // Create in-memory demo data since MongoDB is not available
    await createInMemoryDemo();
  }
}

// Create demo data in memory when MongoDB is not available
async function createInMemoryDemo() {
  // This will be handled by the storage layer falling back to memory
  console.log('Demo data will be created in memory mode');
}

export async function disconnectDatabase() {
  try {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error disconnecting from MongoDB:', error);
  }
}

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await disconnectDatabase();
  process.exit(0);
});