import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getDB } from '../config/database';
import { encryptFile, decryptFile, calculateChecksum } from '../utils/encryption';
import { Document, DOCUMENT_COLLECTION } from '../models/Document';
import { v4 as uuidv4 } from 'uuid';

export class StorageService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });
    this.bucketName = process.env.S3_BUCKET_NAME || 'kyc-documents-dev';
  }

  /**
   * Upload document to S3 with encryption
   */
  async uploadToS3(
    buffer: Buffer,
    userId: string,
    documentType: string,
    documentId: string
  ): Promise<{ s3Path: string; encryptedPath: string; keyId: string; checksum: string }> {
    try {
      // Calculate checksum before encryption
      const checksum = calculateChecksum(buffer);
      
      // Encrypt the file
      const { encryptedData, iv, keyId } = encryptFile(buffer);
      
      // Generate S3 keys
      const s3Key = `documents/${userId}/${documentType}_${documentId}.jpg`;
      const encryptedS3Key = `encrypted/${userId}/${documentType}_${documentId}.enc`;
      
      // Upload encrypted file to S3
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: encryptedS3Key,
        Body: encryptedData,
        ContentType: 'application/octet-stream',
        Metadata: {
          userId,
          documentType,
          documentId,
          keyId,
          iv,
          checksum,
        },
      });
      
      await this.s3Client.send(command);
      
      return {
        s3Path: `s3://${this.bucketName}/${s3Key}`,
        encryptedPath: `s3://${this.bucketName}/${encryptedS3Key}`,
        keyId,
        checksum
      };
    } catch (error) {
      console.error('S3 upload error:', error);
      throw new Error('Failed to upload document to S3');
    }
  }

  /**
   * Download and decrypt document from S3
   */
  async downloadFromS3(encryptedPath: string, iv: string): Promise<Buffer> {
    try {
      // Parse S3 path
      const match = encryptedPath.match(/s3:\/\/([^\/]+)\/(.+)/);
      if (!match) {
        throw new Error('Invalid S3 path format');
      }
      
      const [, bucket, key] = match;
      
      // Download from S3
      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      });
      
      const response = await this.s3Client.send(command);
      const encryptedData = await this.streamToBuffer(response.Body as any);
      
      // Decrypt
      const decrypted = decryptFile(encryptedData, iv);
      
      return decrypted;
    } catch (error) {
      console.error('S3 download error:', error);
      throw new Error('Failed to download document from S3');
    }
  }

  /**
   * Save document metadata to MongoDB
   */
  async saveMetadata(documentData: Partial<Document>): Promise<void> {
    const db = getDB();
    const collection = db.collection(DOCUMENT_COLLECTION);
    
    await collection.insertOne({
      ...documentData,
      uploaded_at: new Date(),
    });
  }

  /**
   * Get document metadata by ID
   */
  async getDocumentMetadata(documentId: string): Promise<Document | null> {
    const db = getDB();
    const collection = db.collection<Document>(DOCUMENT_COLLECTION);
    
    return await collection.findOne({ document_id: documentId });
  }

  /**
   * Update document status and metadata
   */
  async updateDocumentStatus(
    documentId: string, 
    status: string, 
    updates: any = {}
  ): Promise<void> {
    const db = getDB();
    const collection = db.collection(DOCUMENT_COLLECTION);
    
    await collection.updateOne(
      { document_id: documentId },
      {
        $set: {
          status,
          ...updates,
          validated_at: new Date(),
        },
      }
    );
  }

  /**
   * Get all documents for a user
   */
  async getUserDocuments(userId: string): Promise<Document[]> {
    const db = getDB();
    const collection = db.collection<Document>(DOCUMENT_COLLECTION);
    
    return await collection.find({ user_id: userId }).sort({ uploaded_at: -1 }).toArray();
  }

  /**
   * Get documents by type for a user
   */
  async getUserDocumentsByType(userId: string, documentType: string): Promise<Document[]> {
    const db = getDB();
    const collection = db.collection<Document>(DOCUMENT_COLLECTION);
    
    return await collection.find({ 
      user_id: userId, 
      document_type: documentType 
    }).toArray();
  }

  /**
   * Delete document (mark as deleted, don't actually delete)
   */
  async deleteDocument(documentId: string): Promise<void> {
    const db = getDB();
    const collection = db.collection(DOCUMENT_COLLECTION);
    
    await collection.updateOne(
      { document_id: documentId },
      {
        $set: {
          status: 'deleted',
          deleted_at: new Date(),
        },
      }
    );
  }

  /**
   * Helper to convert stream to buffer
   */
  private async streamToBuffer(stream: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }

  /**
   * Generate unique document ID
   */
  generateDocumentId(): string {
    return `doc_${uuidv4()}`;
  }
}
