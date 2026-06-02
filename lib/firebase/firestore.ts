/**
 * GENERIC FIRESTORE HELPERS
 * This file provides reusable functions for basic database operations.
 * It uses TypeScript Generics <T> to ensure data stays type-safe.
 */

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  getDocs,
  DocumentData,
  WithFieldValue,
  QueryConstraint,
  CollectionReference,
} from "firebase/firestore";
import { app } from "./config";

// The core Firestore database instance
export const db = getFirestore(app);

/**
 * Fetch a single document by its ID.
 */
export async function getDocument<T>(
  collectionName: string,
  id: string
): Promise<T | null> {
  const docRef = doc(db, collectionName, id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as T) : null;
}

/**
 * Create or overwrite a document at a specific ID.
 */
export async function setDocument<T extends DocumentData>(
  collectionName: string,
  id: string,
  data: WithFieldValue<T>
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await setDoc(docRef, data);
}

/**
 * Add a new document to a collection (letting Firebase generate the ID).
 */
export async function addDocument<T extends DocumentData>(
  collectionName: string,
  data: WithFieldValue<T>
): Promise<string> {
  const colRef = collection(db, collectionName) as CollectionReference<T>;
  const docRef = await addDoc(colRef, data);
  return docRef.id;
}

/**
 * Update specific fields of an existing document.
 */
export async function updateDocument(
  collectionName: string,
  id: string,
  data: Partial<DocumentData>
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await updateDoc(docRef, data);
}

/**
 * Delete a document by its ID.
 */
export async function deleteDocument(
  collectionName: string,
  id: string
): Promise<void> {
  const docRef = doc(db, collectionName, id);
  await deleteDoc(docRef);
}

/**
 * Run a query against a collection and return the data.
 */
export async function queryCollection<T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> {
  const colRef = collection(db, collectionName);
  const q = query(colRef, ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as T);
}

/**
 * Run a query and return data PLUS the document ID.
 */
export async function queryCollectionWithIds<T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<Array<T & { id: string }>> {
  const colRef = collection(db, collectionName);
  const q = query(colRef, ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
}
