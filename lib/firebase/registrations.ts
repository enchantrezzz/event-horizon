/**
 * REGISTRATION LOGIC
 * This file handles users joining and leaving events.
 * It uses Firestore Transactions to ensure attendee counts stay accurate.
 */

import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import type { Registration, RegistrationStatus } from "@/types";

import { db } from "./firestore";
import { listEventsByCreator, EVENTS_COLLECTION } from "./events";

export const REGISTRATIONS_COLLECTION = "registrations" as const;

/**
 * MAPPER: Transforms raw registration data into a clean object.
 */
function mapRegistration(id: string, data: any): Registration {
  return {
    id,
    eventId: data.eventId,
    userId: data.userId,
    status: data.status,
    registeredAt: data.registeredAt?.toDate() || new Date(),
    attended: data.attended || false,
    attendedAt: data.attendedAt?.toDate(),
  };
}

/**
 * CHECK-IN USER
 * Marks a user as attended for an event.
 */
export async function checkInUser(
  eventId: string,
  userId: string
): Promise<void> {
  const registrationId = `${userId}_${eventId}`;
  const registrationRef = doc(db, REGISTRATIONS_COLLECTION, registrationId);

  const snap = await getDoc(registrationRef);
  if (!snap.exists()) {
    throw new Error("Registration not found");
  }

  await updateDoc(registrationRef, {
    attended: true,
    attendedAt: serverTimestamp(),
  });
}

/**
 * JOIN EVENT (Transaction)
 * 1. Checks if event exists and is published.
 * 2. Checks if user is already registered.
 * 3. Checks if event is full.
 * 4. Creates registration AND increments attendeeCount in one go.
 */
export async function registerForEvent(
  eventId: string,
  userId: string
): Promise<string> {
  const eventRef = doc(db, EVENTS_COLLECTION, eventId);
  const registrationId = `${userId}_${eventId}`;
  const registrationRef = doc(db, REGISTRATIONS_COLLECTION, registrationId);

  await runTransaction(db, async (transaction) => {
    const eventSnap = await transaction.get(eventRef);
    if (!eventSnap.exists()) throw new Error("Event not found");

    const eventData = eventSnap.data();
    if (eventData.status !== "published") throw new Error("Event not open");

    const regSnap = await transaction.get(registrationRef);
    if (regSnap.exists()) throw new Error("Already registered");

    const currentCount = eventData.attendeeCount || 0;
    if (eventData.participantLimit && currentCount >= eventData.participantLimit) {
      throw new Error("Event full");
    }

    transaction.set(registrationRef, {
      eventId,
      userId,
      status: "confirmed",
      registeredAt: serverTimestamp(),
    });

    transaction.update(eventRef, {
      attendeeCount: currentCount + 1,
    });
  });

  return registrationId;
}

/**
 * CANCEL REGISTRATION (Transaction)
 * Removes the registration record and decrements the attendee count.
 */
export async function cancelRegistration(
  eventId: string,
  userId: string
): Promise<void> {
  const eventRef = doc(db, EVENTS_COLLECTION, eventId);
  const registrationId = `${userId}_${eventId}`;
  const registrationRef = doc(db, REGISTRATIONS_COLLECTION, registrationId);

  await runTransaction(db, async (transaction) => {
    const regSnap = await transaction.get(registrationRef);
    if (!regSnap.exists()) throw new Error("Registration not found");

    const eventSnap = await transaction.get(eventRef);
    const currentCount = eventSnap.data()?.attendeeCount || 1;

    transaction.delete(registrationRef);
    transaction.update(eventRef, {
      attendeeCount: Math.max(0, currentCount - 1),
    });
  });
}

/**
 * STATUS CHECK: Returns true if user is already in the event.
 */
export async function isUserRegistered(
  eventId: string,
  userId: string
): Promise<boolean> {
  const registrationId = `${userId}_${eventId}`;
  const ref = doc(db, REGISTRATIONS_COLLECTION, registrationId);
  const snap = await getDoc(ref);
  return snap.exists();
}

/**
 * EVENT QUERY: List all users registered for a specific event.
 */
export async function listRegistrationsForEvent(eventId: string): Promise<Registration[]> {
  const q = query(
    collection(db, REGISTRATIONS_COLLECTION),
    where("eventId", "==", eventId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapRegistration(d.id, d.data()));
}

/**
 * ORGANIZER QUERY: List all registrations for all events owned by an organizer.
 */
export async function listRegistrationsForOrganizer(organizerId: string): Promise<Registration[]> {
  const events = await listEventsByCreator(organizerId);
  const eventIds = events.map((e: { id: string }) => e.id);
  if (eventIds.length === 0) return [];

  // Fetch all registrations in parallel for each event
  const results = await Promise.all(
    eventIds.map((id: string) => listRegistrationsForEvent(id))
  );
  
  return results.flat().sort((a, b) => b.registeredAt.getTime() - a.registeredAt.getTime());
}


/**
 * USER QUERY: List all events a specific user is attending.
 */
export async function listUserRegistrations(userId: string): Promise<Registration[]> {
  const q = query(
    collection(db, REGISTRATIONS_COLLECTION),
    where("userId", "==", userId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapRegistration(d.id, d.data()));
}
