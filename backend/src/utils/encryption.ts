/**
 * Encryption Utilities
 * Provides AES-256 encryption/decryption for document storage
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits

/**
 * Get encryption key from environment or generate one
 */
function getEncryptionKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY;
  
  if (!key) {
    throw new Error('ENCRYPTION_KEY not set in environment variables');
  }
  
  // Ensure key is exactly 32 bytes
  if (key.length < KEY_LENGTH) {
    // Pad with zeros if too short
    return Buffer.from(key.padEnd(KEY_LENGTH, '0'));
  } else if (key.length > KEY_LENGTH) {
    // Truncate if too long
    return Buffer.from(key.substring(0, KEY_LENGTH));
  }
  
  return Buffer.from(key);
}

/**
 * Encrypt data using AES-256-CBC
 */
export function encrypt(data: Buffer): { encrypted: Buffer; iv: Buffer; keyId: string } {
  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
    
    // Generate key ID for tracking (hash of key)
    const keyId = crypto.createHash('sha256').update(key).digest('hex').substring(0, 16);
    
    return {
      encrypted,
      iv,
      keyId
    };
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt data using AES-256-CBC
 */
export function decrypt(encrypted: Buffer, iv: Buffer): Buffer {
  try {
    const key = getEncryptionKey();
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

/**
 * Encrypt file and return encrypted buffer with IV
 */
export function encryptFile(fileBuffer: Buffer): { 
  encryptedData: Buffer; 
  iv: string; 
  keyId: string 
} {
  const { encrypted, iv, keyId } = encrypt(fileBuffer);
  
  return {
    encryptedData: encrypted,
    iv: iv.toString('hex'),
    keyId
  };
}

/**
 * Decrypt file from encrypted buffer and IV
 */
export function decryptFile(encryptedData: Buffer, ivHex: string): Buffer {
  const iv = Buffer.from(ivHex, 'hex');
  return decrypt(encryptedData, iv);
}

/**
 * Generate a unique encryption key ID
 */
export function generateKeyId(): string {
  return crypto.randomBytes(8).toString('hex');
}

/**
 * Calculate file checksum for integrity verification
 */
export function calculateChecksum(data: Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Verify file integrity using checksum
 */
export function verifyChecksum(data: Buffer, expectedChecksum: string): boolean {
  const actualChecksum = calculateChecksum(data);
  return actualChecksum === expectedChecksum;
}
