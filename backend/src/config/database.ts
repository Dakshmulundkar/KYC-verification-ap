import { MongoClient, Db } from 'mongodb';
import { initializeDatabase } from './initDatabase';

let db: Db;
let client: MongoClient;

export const connectDB = async (): Promise<Db> => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/kyc_verification';
    client = new MongoClient(uri);
    await client.connect();
    db = client.db();
    console.log('Connected to MongoDB');
    
    // Initialize database (create collections and indexes)
    await initializeDatabase(db);
    
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
};

export const getDB = (): Db => {
  if (!db) {
    throw new Error('Database not initialized. Call connectDB first.');
  }
  return db;
};

export const closeDB = async (): Promise<void> => {
  if (client) {
    await client.close();
    console.log('MongoDB connection closed');
  }
};
