/**
 * Database Initialization Script
 * Creates collections and indexes for the KYC system
 */

import { Db } from 'mongodb';
import { DOCUMENT_COLLECTION, DOCUMENT_INDEXES } from '../models/Document';
import { VERIFICATION_COLLECTION, VERIFICATION_INDEXES } from '../models/Verification';

export async function initializeDatabase(db: Db): Promise<void> {
  console.log('Initializing database...');
  
  try {
    // Create Documents collection and indexes
    const documentsExists = await db.listCollections({ name: DOCUMENT_COLLECTION }).hasNext();
    if (!documentsExists) {
      await db.createCollection(DOCUMENT_COLLECTION);
      console.log(`Created collection: ${DOCUMENT_COLLECTION}`);
    }
    
    // Create indexes for documents
    for (const index of DOCUMENT_INDEXES) {
      await db.collection(DOCUMENT_COLLECTION).createIndex(index.key, { 
        name: index.name,
        unique: (index as any).unique || false 
      });
      console.log(`Created index: ${index.name} on ${DOCUMENT_COLLECTION}`);
    }
    
    // Create Verifications collection and indexes
    const verificationsExists = await db.listCollections({ name: VERIFICATION_COLLECTION }).hasNext();
    if (!verificationsExists) {
      await db.createCollection(VERIFICATION_COLLECTION);
      console.log(`Created collection: ${VERIFICATION_COLLECTION}`);
    }
    
    // Create indexes for verifications
    for (const index of VERIFICATION_INDEXES) {
      await db.collection(VERIFICATION_COLLECTION).createIndex(index.key, { 
        name: index.name,
        unique: (index as any).unique || false 
      });
      console.log(`Created index: ${index.name} on ${VERIFICATION_COLLECTION}`);
    }
    
    console.log('Database initialization completed successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}
