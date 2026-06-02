/**
 * EVENT MANAGEMENT LOGIC
 * This file handles all CRUD operations for the 'events' collection.
 */

import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type FieldValue,
  type QueryConstraint,
} from "firebase/firestore";

import type {
  AgeRequirement,
  CreateEventInput,
  Event,
  EventBanner,
  EventCategory,
  EventStatus,
} from "@/types";

import { getCurrentUser } from "./auth";
import { db } from "./firestore";
import { deleteFile, uploadFile } from "./storage";

export const EVENTS_COLLECTION = "events" as const;

/**
 * HELPER: Converts Firestore Timestamps to JS Date objects.
 */
function toDate(value: unknown): Date {
  if (!value) return new Date(0);
  if (value instanceof Date) return value;
  if (typeof value === "object" && value && "toDate" in value) {
    const maybe = value as { toDate?: () => Date };
    if (typeof maybe.toDate === "function") return maybe.toDate();
  }
  if (typeof value === "object" && value && "seconds" in value) {
    const maybe = value as { seconds?: number };
    if (typeof maybe.seconds === "number") return new Date(maybe.seconds * 1000);
  }
  return new Date(String(value));
}

/**
 * MAPPER: Transforms a raw database document into a clean Event object.
 */
function mapEvent(id: string, data: any): Event {
  return {
    id,
    title: data.title,
    category: data.category,
    description: data.description,
    location: data.location,
    startAt: toDate(data.startAt),
    ageRequirement: data.ageRequirement,
    videoLink: data.videoLink,
    participantLimit: data.participantLimit ?? null,
    attendeeCount: data.attendeeCount || 0,
    autoClose: Boolean(data.autoClose),
    banner: data.banner ?? null,
    status: data.status,
    createdBy: data.createdBy,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

/**
 * CREATE: Saves a new event to Firestore.
 */
export async function createEvent(
  input: CreateEventInput,
  options?: { bannerFile?: any; bannerContentType?: string }
): Promise<string> {
  const createdBy = getCurrentUser()?.uid;
  if (!createdBy) throw new Error("Unauthorized");

  const eventRef = doc(collection(db, EVENTS_COLLECTION));
  const eventId = eventRef.id;

  const docData = {
    title: input.title,
    category: input.category,
    description: input.description,
    location: input.location,
    startAt: Timestamp.fromDate(input.startAt),
    ageRequirement: input.ageRequirement,
    videoLink: input.videoLink || null, // Convert undefined or empty string to null
    participantLimit: input.participantLimit ?? null,
    attendeeCount: 0,
    autoClose: input.autoClose,
    status: input.status ?? "published",
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(eventRef, docData);

  // Handle banner upload if provided
  if (options?.bannerFile) {
    const path = `events/${eventId}/banner`;
    const url = await uploadFile(path, options.bannerFile, { contentType: options.bannerContentType });
    await updateDoc(eventRef, { banner: { url, path }, updatedAt: serverTimestamp() });
  }

  return eventId;
}

/**
 * FETCH: Gets a single event by ID.
 */
export async function getEventById(eventId: string): Promise<Event | null> {
  const ref = doc(db, EVENTS_COLLECTION, eventId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return mapEvent(snap.id, snap.data());
}

/**
 * QUERY: Lists events with optional filtering and sorting.
 */
export async function listEvents(options?: { status?: EventStatus; upcomingOnly?: boolean; limit?: number }): Promise<Event[]> {
  const constraints: QueryConstraint[] = [];
  if (options?.status) constraints.push(where("status", "==", options.status));
  if (options?.upcomingOnly) constraints.push(where("startAt", ">=", Timestamp.now()));
  
  constraints.push(orderBy("startAt", "asc"));
  if (options?.limit) constraints.push(limit(options.limit));

  const q = query(collection(db, EVENTS_COLLECTION), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapEvent(d.id, d.data()));
}

/**
 * QUERY: Lists all events created by a specific user.
 */
export async function listEventsByCreator(uid: string): Promise<Event[]> {
  const q = query(
    collection(db, EVENTS_COLLECTION),
    where("createdBy", "==", uid)
  );
  const snapshot = await getDocs(q);
  const events = snapshot.docs.map((d) => mapEvent(d.id, d.data()));
  
  // Sort in JavaScript instead of Firestore to avoid composite index requirement
  return events.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * UPDATE: Updates an existing event.
 */
export async function updateEvent(
  eventId: string,
  input: Partial<CreateEventInput>,
  options?: { bannerFile?: any; bannerContentType?: string; removeBanner?: boolean }
): Promise<void> {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error("Unauthorized");

  const eventRef = doc(db, EVENTS_COLLECTION, eventId);
  
  // Check if event exists and user has permission
  const eventSnap = await getDoc(eventRef);
  if (!eventSnap.exists()) throw new Error("Event not found");
  
  const eventData = eventSnap.data();
  if (eventData.createdBy !== currentUser.uid) {
    throw new Error("You can only edit events you created");
  }

  const updateData: any = {
    ...input,
    updatedAt: serverTimestamp(),
  };

  // Convert startAt to Timestamp if provided
  if (input.startAt) {
    updateData.startAt = Timestamp.fromDate(input.startAt);
  }

  // Handle banner operations
  if (options?.removeBanner && eventData.banner?.path) {
    await deleteFile(eventData.banner.path);
    updateData.banner = null;
  } else if (options?.bannerFile) {
    // Delete old banner if exists
    if (eventData.banner?.path) {
      await deleteFile(eventData.banner.path);
    }
    // Upload new banner
    const path = `events/${eventId}/banner`;
    const url = await uploadFile(path, options.bannerFile, { contentType: options.bannerContentType });
    updateData.banner = { url, path };
  }

  await updateDoc(eventRef, updateData);
}

/**
 * DELETE: Removes an event and its associated data.
 */
export async function deleteEvent(eventId: string): Promise<void> {
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error("Unauthorized");

  const eventRef = doc(db, EVENTS_COLLECTION, eventId);
  
  // Check if event exists and user has permission
  const eventSnap = await getDoc(eventRef);
  if (!eventSnap.exists()) throw new Error("Event not found");
  
  const eventData = eventSnap.data();
  if (eventData.createdBy !== currentUser.uid) {
    throw new Error("You can only delete events you created");
  }

  // Delete banner if exists
  if (eventData.banner?.path) {
    try {
      await deleteFile(eventData.banner.path);
    } catch (error) {
      console.warn("Failed to delete banner file:", error);
    }
  }

  // Delete the event document
  await deleteDoc(eventRef);
}

/**
 * HELPER: Specific query for the homepage.
 */
export async function listUpcomingEvents(limitCount = 20): Promise<Event[]> {
  return listEvents({ status: "published", upcomingOnly: true, limit: limitCount });
}
