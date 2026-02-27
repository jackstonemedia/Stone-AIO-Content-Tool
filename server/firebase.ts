import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import dotenv from 'dotenv';

dotenv.config();

// Check if Firebase Admin is already initialized
if (getApps().length === 0) {
  // Only initialize if we have credentials
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    try {
      const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace literal \n with actual newlines for the private key
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      };

      initializeApp({
        credential: cert(serviceAccount),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });
      console.log('Firebase Admin initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Firebase Admin:', error);
    }
  } else {
    console.warn('Missing Firebase Admin credentials. Initializing in MOCK/DEMO mode (DB calls will fail or be mocked).');
    // Initialize with a dummy project ID to prevent getFirestore() from crashing
    // This allows the server to start, though DB operations will fail if not mocked at the usage level
    try {
        initializeApp({ projectId: 'demo-project' });
    } catch (e) {
        console.error("Failed to initialize mock Firebase App", e);
    }
  }
}

// Export db and storage. 
// If initializeApp failed completely, these getters might still throw.
// We'll wrap them or just let them throw if the mock init above failed (which shouldn't happen for projectId only).
export const db = getFirestore();
export const storage = getStorage().bucket();

/**
 * Generates a public URL for a file stored in Firebase Storage.
 */
export const getPublicUrl = (filePath: string): string => {
  const bucketName = process.env.FIREBASE_STORAGE_BUCKET;
  if (!bucketName) return '';
  return `https://storage.googleapis.com/${bucketName}/${filePath}`;
};
