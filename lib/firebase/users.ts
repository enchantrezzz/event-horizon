/**
 * USER PROFILE LOGIC
 * This file handles saving and retrieving user-specific data (bio, name, etc.).
 */

import {
  Timestamp,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import type { UserProfile } from "@/types";
import { db } from "./firestore";

export const USERS_COLLECTION = "users" as const;

/**
 * FETCH: Gets a user's profile data from Firestore.
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const ref = doc(db, USERS_COLLECTION, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  
  const data = snap.data();
  return {
    ...data,
    uid: data.uid,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  } as UserProfile;
}

/**
 * CREATE: Initializes a new profile record for a user.
 */
export async function createUserProfile(
  uid: string,
  input: Partial<UserProfile>
): Promise<void> {
  const ref = doc(db, USERS_COLLECTION, uid);
  await setDoc(ref, {
    ...input,
    uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * UPDATE: Partially updates a user's profile information.
 */
export async function updateUserProfile(
  uid: string,
  patch: Partial<UserProfile>
): Promise<void> {
  const ref = doc(db, USERS_COLLECTION, uid);
  await updateDoc(ref, {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}
