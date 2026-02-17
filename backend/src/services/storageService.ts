import crypto from 'crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getDB } from '../config/database';

export class StorageService {
  private s3Client: S3Client;
  private bucketName: string;
  private encryptionKey: Buffer;

  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      },
    });
    this.bucketName = process.env.S3_BUCKET_NAME || 'kyc-documents';
    
    // Use environment variable or generate a key (in production, use proper key management)
    const keyString = process.env.ENCRYPTION_KEY || 'default_32_character_key_change_me!';
    this.encryptionKey = Buffer.from(keyString.padEnd(32, '0').slice(0, 32));
  }

  encryptFile(buffer: Buffer, userId: string): { encrypted: Buffer; keyId: string } {
    // Generate unique IV for each encryption
    const iv = crypto.randomBytes(16);
    
    // Create cipher
    const cipher = crypto.createCipheriv('aes-256-cbc', this.encryptionKey, iv);
    
    // Encrypt
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    
    // Prepend IV to encrypted data
    const encryptedWithIV = Buffer.concat([iv, encrypted]);
    
    // Generate key ID (in production, use proper key management service)
    const keyId = `key_${userId}_${Date.now()}`;
    
    return { encrypted: encryptedWithIV, keyId };
  }

  decryptFile(encryptedBuffer: Buffer): Buffer {
    // Extract IV from the beginning
    const iv = encryptedBuffer.slice(0, 16);
    const encrypted = encryptedBuffer.slice(16);
    
    // Create decipher
    const decipher = crypto.createDecipheriv('aes-256-cbc', this.encryptionKey, iv);
    
    // Decrypt
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    
    return decrypted;
  }

  async uploadToS3(
    buffer: Buffer,
    userId: string,
    documentType: string,
    documentId: string
  ): Promise<string> {
    // Encrypt the file
    const { encrypted, keyId } = this.encryptFile(buffer, userId);
    
    // Generate S3 key
    const s3Key = `encrypted/${userId}/${documentType}_${documentId}.enc`;
    
    try {
      // Upload to S3
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: s3Key,
        Body: encrypted,
        ContentType: 'application/octet-stream',
        Metadata: {
          userId,
          documentType,
          documentId,
          keyId,
        },
      });
      
      await this.s3Client.send(command);
      
      return `s3://${this.bucketName}/${s3Key}`;
    } catch (error) {
      console.error('S3 upload error:', error);
      throw new Error('Failed to upload document to S3');
    }
  }

  async saveMetadata(documentData: any): Promise<void> {
    const db = getDB();
    const collection = db.collection('documents');
    
    await collection.insertOne({
      ...documentData,
      created_at: new Date(),
    });
  }

  async getDocumentMetadata(documentId: string): Promise<any> {
    const db = getDB();
    const collection = db.collection('documents');
    
    return await collection.findOne({ document_id: documentId });
  }

  async updateDocumentStatus(documentId: string, status: string, updates: any = {}): Promise<void> {
    const db = getDB();
    const collection = db.collection('documents');
    
    await collection.updateOne(
      { document_id: documentId },
      {
        $set: {
          status,
          ...updates,
          updated_at: new Date(),
        },
      }
    );
  }

  async getUserDocuments(userId: string): Promise<any[]> {
    const db = getDB();
    const collection = db.collection('documents');
    
    return await collection.find({ user_id: userId }).toArray();
  }
}
