export type UserRole = 'user' | 'organizer' | 'admin';
export type EventStatus = 'draft' | 'published' | 'completed' | 'cancelled';
export type RegistrationStatus = 'confirmed' | 'pending' | 'cancelled';

/*
* UserProfile represents a user within the system
* Includes essential details (uid, email, displayName etc)
* We track roles (user, organizer, admin) and when their profiles were created
*/
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  firstName?: string;
  surname?: string;
  bio?: string;
  phone?: string;
  age?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export type EventCategory =
  | "Music"
  | "Conference"
  | "Workshop"
  | "Networking"
  | "Art & Culture"
  | "Virtual"
  | "Sports"
  | "Food & Drink";

export type AgeRequirement = "All ages" | "18+" | "21+" | "Under 18";

export interface EventBanner {
  url: string;
  path: string;
}

/*
* Core of the system
* Captures everything you need to know about an event (title, category, description etc)
*/
export interface Event {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  location: string;
  startAt: Date;
  ageRequirement: AgeRequirement;
  videoLink?: string;
  participantLimit?: number | null;
  attendeeCount: number; // track to show how many spots are taken (autoClose event when at capacity)
  autoClose: boolean;
  banner?: EventBanner | null;
  status: EventStatus;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEventInput {
  title: string;
  category: EventCategory;
  description: string;
  location: string;
  startAt: Date;
  ageRequirement: AgeRequirement;
  videoLink?: string;
  participantLimit?: number | null;
  attendeeCount: number;
  autoClose: boolean;
  status?: EventStatus;
}

/*
* Links a user to an event
*/
export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  status: RegistrationStatus;
  registeredAt: Date;
  attended: boolean;
  attendedAt?: Date;
}
