export type AgeOption = "All ages" | "18+" | "21+" | "Under 18";
export type CategoryOption = "" | "Music" | "Conference" | "Workshop" | "Networking" | "Art & Culture" | "Virtual" | "Sports" | "Food & Drink";

export interface FormState {
  title: string;
  category: CategoryOption;
  bannerFile: File | null;
  bannerPreview: string | null;
  description: string;
  location: string;
  date: string;
  time: string;
  ageRequirement: AgeOption;
  videoLink: string;
  participantLimit: string;
  autoClose: boolean;
}
