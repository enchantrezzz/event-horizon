/**
 * FIREBASE AUTH ENGINE
 * This file provides a clean API for authentication logic.
 * It hides the complex Firebase SDK details from the rest of the app.
 */

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  User,
} from "firebase/auth";
import { app } from "./config";

// Initialize the Auth instance linked to our Firebase app
let _auth: any;
const getAuthInstance = () => {
  if (!_auth) {
    _auth = getAuth(app);
  }
  return _auth;
};

/**
 * Sign in a user with email and password.
 */
export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(getAuthInstance(), email, password);
}

/**
 * Create a new user account with email and password.
 */
export async function signUp(email: string, password: string) {
  return createUserWithEmailAndPassword(getAuthInstance(), email, password);
}

/**
 * Sign in using a Google Popup window.
 */
export async function signInWithGoogle() {
  const auth = getAuthInstance();
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  return signInWithPopup(auth, provider);
}

/**
 * Sign in using Google Redirect (fallback for popup blockers).
 */
export async function signInWithGoogleRedirect() {
  const auth = getAuthInstance();
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  return signInWithRedirect(auth, provider);
}

/**
 * Get the result of a redirect sign-in.
 */
export async function getGoogleRedirectResult() {
  return getRedirectResult(getAuthInstance());
}

/**
 * Sign out the current user and clear the session.
 */
export async function logOut() {
  return signOut(getAuthInstance());
}

/**
 * SET UP A LISTENER
 * It triggers the callback every time a user logs in or out.
 * used by our AuthContext to update the global app state.
 */
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(getAuthInstance(), callback);
}

/**
 * Get the current user directly.
 */
export function getCurrentUser() {
  return getAuthInstance().currentUser;
}
