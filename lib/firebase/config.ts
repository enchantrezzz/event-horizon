/**
 * FIREBASE CONFIGURATION
 * This file initializes the Firebase connection using environment variables.
 * It uses NEXT_PUBLIC prefixes for the web app.
 */

import { getAnalytics } from "firebase/analytics";
import { initializeApp, getApps, getApp } from "firebase/app";

// Firebase credentials from .env files
const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase App (prevents double-initialization)
export const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Analytics only in the browser
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
