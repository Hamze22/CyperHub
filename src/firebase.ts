import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  setLogLevel,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyDodjptj6cghfOFzAS-LpzxaWlz1oWvB68',
  authDomain: 'studio-4823652057-5116a.firebaseapp.com',
  projectId: 'studio-4823652057-5116a',
  storageBucket: 'studio-4823652057-5116a.firebasestorage.app',
  messagingSenderId: '414109675894',
  appId: '1:414109675894:web:9bc0a03be279c583088a57',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

function createFirestoreInstance(): Firestore {
  try {
    setLogLevel('silent');
  } catch {
    // Ignore if logger already configured
  }
  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
    });
  } catch {
    return getFirestore(app);
  }
}

export const db = createFirestoreInstance();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errorMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  const serialized = JSON.stringify(errInfo);
  const isConnectivityIssue =
    errorMessage.includes('the client is offline') ||
    errorMessage.includes('unavailable') ||
    errorMessage.includes('NOT_FOUND') ||
    errorMessage.includes('does not exist');

  if (isConnectivityIssue) {
    console.warn('Firestore unavailable, using local storage fallback:', serialized);
  } else {
    console.error('Firestore Error:', serialized);
  }
  throw new Error(serialized);
}

let connectionProbePromise: Promise<boolean> | null = null;

export function testConnection(): Promise<boolean> {
  if (!connectionProbePromise) {
    connectionProbePromise = (async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        return true;
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        // Permission-denied still means Firestore server is reachable and database exists.
        if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
          return true;
        }
        return false;
      }
    })();
  }
  return connectionProbePromise;
}

void testConnection();
