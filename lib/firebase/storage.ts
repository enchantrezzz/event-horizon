/**
 * FIREBASE STORAGE HELPERS
 * This file handles file uploads (like event banners) to the cloud.
 */

import {
  getStorage,
  ref,
  uploadBytes,
  UploadMetadata,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { app } from "./config";

// Core Storage instance
export const storage = getStorage(app);

/**
 * Upload a file and get back its public download URL.
 */
export async function uploadFile(
  path: string,
  file: Blob | Uint8Array | ArrayBuffer,
  metadata?: UploadMetadata
): Promise<string> {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, metadata);
  return getDownloadURL(storageRef);
}

/**
 * Remove a file from storage.
 */
export async function deleteFile(path: string): Promise<void> {
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}

/**
 * Get the public URL for a file that already exists.
 */
export async function getFileURL(path: string): Promise<string> {
  const storageRef = ref(storage, path);
  return getDownloadURL(storageRef);
}
