import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

function readEnv(key: string): string {
  // Works in both Vite browser bundles (import.meta.env) and Node/tsx test scripts (process.env)
  const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
  if (viteEnv && typeof viteEnv[key] === 'string' && viteEnv[key]!.trim().length > 0) {
    return viteEnv[key]!.trim();
  }
  if (typeof process !== 'undefined' && process.env && typeof process.env[key] === 'string') {
    return process.env[key]!.trim();
  }
  return '';
}

export function getFirebaseConfig(): FirebaseEnvConfig {
  return {
    apiKey: readEnv('VITE_FIREBASE_API_KEY'),
    authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
    databaseURL: readEnv('VITE_FIREBASE_DATABASE_URL'),
    projectId: readEnv('VITE_FIREBASE_PROJECT_ID'),
    storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: readEnv('VITE_FIREBASE_APP_ID'),
  };
}

export function isFirebaseConfigured(): boolean {
  const cfg = getFirebaseConfig();
  return Boolean(cfg.databaseURL && cfg.projectId && cfg.apiKey);
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Database | null = null;

export function getBattleDatabase(): Database | null {
  if (!isFirebaseConfigured()) return null;

  if (cachedDb) return cachedDb;

  const cfg = getFirebaseConfig();
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(cfg);
  cachedDb = getDatabase(cachedApp, cfg.databaseURL);
  return cachedDb;
}
