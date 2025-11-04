import { db } from "./db";
import { auditLogs, electronicSignatures, systemAccessLog } from "@shared/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import crypto from "crypto";

export interface AuditEntry {
  projectId?: string;
  userId?: number;
  tableName: string;
  recordId: string;
  action: "CREATE" | "UPDATE" | "DELETE";
  fieldName?: string;
  oldValue?: string;
  newValue?: string;
  reasonForChange?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface SignatureRequest {
  projectId: string;
  userId: number;
  documentType: string;
  documentId: string;
  signatureType: "APPROVAL" | "REVIEW" | "ELECTRONIC_SIGNATURE";
  reasonForSigning?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface AccessLogEntry {
  userId?: number;
  accessType: "LOGIN" | "LOGOUT" | "ACCESS_DENIED";
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  details?: string;
}

export class AuditService {
  /**
   * Create an audit trail entry for data changes
   */
  async createAuditEntry(entry: AuditEntry): Promise<void> {
    try {
      await db.insert(auditLogs).values({
        id: nanoid(),
        projectId: entry.projectId,
        userId: entry.userId,
        tableName: entry.tableName,
        recordId: entry.recordId,
        action: entry.action,
        fieldName: entry.fieldName,
        oldValue: entry.oldValue,
        newValue: entry.newValue,
        reasonForChange: entry.reasonForChange,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Failed to create audit entry:", error);
      throw error;
    }
  }

  /**
   * Create multiple audit entries for bulk operations
   */
  async createBulkAuditEntries(entries: AuditEntry[]): Promise<void> {
    try {
      const auditEntries = entries.map(entry => ({
        id: nanoid(),
        projectId: entry.projectId,
        userId: entry.userId,
        tableName: entry.tableName,
        recordId: entry.recordId,
        action: entry.action,
        fieldName: entry.fieldName,
        oldValue: entry.oldValue,
        newValue: entry.newValue,
        reasonForChange: entry.reasonForChange,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        timestamp: new Date(),
      }));

      await db.insert(auditLogs).values(auditEntries);
    } catch (error) {
      console.error("Failed to create bulk audit entries:", error);
      throw error;
    }
  }

  /**
   * Get audit trail for a specific record
   */
  async getAuditTrail(projectId: string, tableName: string, recordId: string) {
    try {
      return await db.select()
        .from(auditLogs)
        .where(
          eq(auditLogs.projectId, projectId) &&
          eq(auditLogs.tableName, tableName) &&
          eq(auditLogs.recordId, recordId)
        )
        .orderBy(auditLogs.timestamp);
    } catch (error) {
      console.error("Failed to get audit trail:", error);
      throw error;
    }
  }

  /**
   * Get all audit entries for a project
   */
  async getProjectAuditTrail(projectId: string, limit: number = 100) {
    try {
      return await db.select()
        .from(auditLogs)
        .where(eq(auditLogs.projectId, projectId))
        .orderBy(auditLogs.timestamp)
        .limit(limit);
    } catch (error) {
      console.error("Failed to get project audit trail:", error);
      throw error;
    }
  }

  /**
   * Create electronic signature
   */
  async createElectronicSignature(request: SignatureRequest): Promise<string> {
    try {
      const signatureId = nanoid();
      
      // Generate encrypted signature value
      const signatureData = {
        userId: request.userId,
        documentType: request.documentType,
        documentId: request.documentId,
        timestamp: new Date().toISOString(),
        reason: request.reasonForSigning
      };
      
      const signatureValue = this.encryptSignature(JSON.stringify(signatureData));

      await db.insert(electronicSignatures).values({
        id: signatureId,
        projectId: request.projectId,
        userId: request.userId,
        documentType: request.documentType,
        documentId: request.documentId,
        signatureType: request.signatureType,
        signatureValue,
        reasonForSigning: request.reasonForSigning,
        ipAddress: request.ipAddress,
        userAgent: request.userAgent,
        isValid: true,
      });

      return signatureId;
    } catch (error) {
      console.error("Failed to create electronic signature:", error);
      throw error;
    }
  }

  /**
   * Verify electronic signature
   */
  async verifyElectronicSignature(signatureId: string): Promise<boolean> {
    try {
      const signature = await db.select()
        .from(electronicSignatures)
        .where(eq(electronicSignatures.id, signatureId))
        .limit(1);

      if (!signature.length) {
        return false;
      }

      const sig = signature[0];
      
      // Verify signature is still valid
      if (!sig.isValid) {
        return false;
      }

      // Decrypt and verify signature integrity
      try {
        const decryptedData = this.decryptSignature(sig.signatureValue);
        const signatureData = JSON.parse(decryptedData);
        
        // Verify signature data integrity
        return signatureData.userId === sig.userId &&
               signatureData.documentType === sig.documentType &&
               signatureData.documentId === sig.documentId;
      } catch (decryptError) {
        console.error("Signature verification failed:", decryptError);
        return false;
      }
    } catch (error) {
      console.error("Failed to verify electronic signature:", error);
      return false;
    }
  }

  /**
   * Invalidate electronic signature
   */
  async invalidateSignature(signatureId: string, reason: string): Promise<void> {
    try {
      await db.update(electronicSignatures)
        .set({ isValid: false })
        .where(eq(electronicSignatures.id, signatureId));

      // Create audit entry for signature invalidation
      await this.createAuditEntry({
        tableName: "electronic_signatures",
        recordId: signatureId,
        action: "UPDATE",
        fieldName: "is_valid",
        oldValue: "true",
        newValue: "false",
        reasonForChange: reason,
      });
    } catch (error) {
      console.error("Failed to invalidate signature:", error);
      throw error;
    }
  }

  /**
   * Log system access
   */
  async logSystemAccess(entry: AccessLogEntry): Promise<void> {
    try {
      await db.insert(systemAccessLog).values({
        id: nanoid(),
        userId: entry.userId,
        accessType: entry.accessType,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        sessionId: entry.sessionId,
        details: entry.details,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error("Failed to log system access:", error);
      throw error;
    }
  }

  /**
   * Get system access logs
   */
  async getSystemAccessLogs(userId?: number, limit: number = 100) {
    try {
      let query = db.select().from(systemAccessLog);
      
      if (userId) {
        query = query.where(eq(systemAccessLog.userId, userId));
      }
      
      return await query.orderBy(systemAccessLog.timestamp).limit(limit);
    } catch (error) {
      console.error("Failed to get system access logs:", error);
      throw error;
    }
  }

  /**
   * Encrypt signature data
   */
  private encryptSignature(data: string): string {
    const algorithm = 'aes-256-cbc';
    const key = process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipher(algorithm, key);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Decrypt signature data
   */
  private decryptSignature(encryptedData: string): string {
    const algorithm = 'aes-256-cbc';
    const key = process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
    const textParts = encryptedData.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encryptedText = textParts.join(':');
    
    const decipher = crypto.createDecipher(algorithm, key);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

export const auditService = new AuditService();