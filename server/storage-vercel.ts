import { DatabaseStorage } from './storage';
import { createClient } from '@vercel/kv';

// Vercel KV client for session storage
export const kv = createClient({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

// Enhanced storage class for Vercel deployment
export class VercelDatabaseStorage extends DatabaseStorage {
  // Add Vercel-specific methods if needed
  
  async getSession(sessionId: string): Promise<any> {
    try {
      return await kv.get(sessionId);
    } catch (error) {
      console.error('Error getting session from KV:', error);
      return null;
    }
  }

  async setSession(sessionId: string, sessionData: any, ttl: number = 3600): Promise<void> {
    try {
      await kv.set(sessionId, sessionData, { ex: ttl });
    } catch (error) {
      console.error('Error setting session in KV:', error);
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      await kv.del(sessionId);
    } catch (error) {
      console.error('Error deleting session from KV:', error);
    }
  }
}

export const storage = new VercelDatabaseStorage();