"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getEventById, updateEvent } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthContext";
import type { Event, EventCategory, AgeRequirement, EventStatus } from "@/types";
import { ArrowLeft, Upload, X } from "lucide-react";
import Link from "next/link";

const CATEGORIES: EventCategory[] = [
  "Music",
  "Conference", 
  "Workshop",
  "Networking",
  "Art & Culture",
  "Virtual",
  "Sports",
  "Food & Drink"
];

const AGE_REQUIREMENTS: AgeRequirement[] = [
  "All ages",
  "18+", 
  "21+",
  "Under 18"
];

const STATUS_OPTIONS: EventStatus[] = [
  "draft",
  "published",
  "completed",
  "cancelled"
];

export default function EditEventPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<EventCategory>("Music");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [ageRequirement, setAgeRequirement] = useState<AgeRequirement>("All ages");
  const [videoLink, setVideoLink] = useState("");
  const [participantLimit, setParticipantLimit] = useState("");
  const [autoClose, setAutoClose] = useState(false);
  const [status, setStatus] = useState<EventStatus>("published");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [removeBanner, setRemoveBanner] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    
    const fetchEvent = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const e = await getEventById(eventId);
        if (!e) {
          setError("Event not found.");
          return;
        }
        
        if (e.createdBy !== user?.uid) {
          setError("You can only edit events you created.");
          return;
        }

        setEvent(e);
        
        // Populate form fields
        setTitle(e.title);
        setCategory(e.category);
        setDescription(e.description);
        setLocation(e.location);
        
        // Format date and time for inputs
        const startAt = new Date(e.startAt);
        setStartDate(startAt.toISOString().split('T')[0]);
        setStartTime(startAt.toTimeString().slice(0, 5));
        
        setAgeRequirement(e.ageRequirement);
        setVideoLink(e.videoLink || "");
        setParticipantLimit(e.participantLimit?.toString() || "");
        setAutoClose(e.autoClose);
        setStatus(e.status);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load event.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventId || !user) return;

    setSaving(true);
    try {
      // Combine date and time
      const startAt = new Date(`${startDate}T${startTime}`);
      
      const updateData = {
        title,
        category,
        description,
        location,
        startAt,
        ageRequirement,
        videoLink: videoLink || undefined,
        participantLimit: participantLimit ? parseInt(participantLimit) : null,
        attendeeCount: event?.attendeeCount || 0,
        autoClose,
        status,
      };

      await updateEvent(eventId, updateData, {
        bannerFile: bannerFile || undefined,
        bannerContentType: bannerFile?.type,
        removeBanner,
      });

      toast.success("Event updated successfully!");
      router.push(`/events/${eventId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update event");
    } finally {
      setSaving(false);
    }
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerFile(file);
      setRemoveBanner(false);
    }
  };

  const handleRemoveBanner = () => {
    setBannerFile(null);
    setRemoveBanner(true);
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="text-center">Loading event...</div>
        </main>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-700 text-sm">
            {error}
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <Link
            href={`/events/${eventId}`}
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Event
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mt-4">Edit Event</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="Enter event title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EventCategory)}
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="Describe your event"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="Event location"
                />
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Date & Time</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Start Time *
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Additional Settings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Additional Settings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Age Requirement
                </label>
                <select
                  value={ageRequirement}
                  onChange={(e) => setAgeRequirement(e.target.value as AgeRequirement)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                >
                  {AGE_REQUIREMENTS.map((age) => (
                    <option key={age} value={age}>{age}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EventStatus)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Video Link (Optional)
                </label>
                <input
                  type="url"
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Participant Limit (Optional)
                </label>
                <input
                  type="number"
                  value={participantLimit}
                  onChange={(e) => setParticipantLimit(e.target.value)}
                  min="1"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                  placeholder="No limit"
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={autoClose}
                    onChange={(e) => setAutoClose(e.target.checked)}
                    className="w-5 h-5 text-rose-500 border-slate-300 rounded focus:ring-rose-500"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Auto-close registration when participant limit is reached
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Banner */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Event Banner</h2>
            
            {event?.banner && !removeBanner && !bannerFile && (
              <div className="mb-4">
                <p className="text-sm text-slate-600 mb-2">Current banner:</p>
                <div className="relative inline-block">
                  <img
                    src={event.banner.url}
                    alt="Current banner"
                    className="w-48 h-24 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveBanner}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {bannerFile && (
              <div className="mb-4">
                <p className="text-sm text-slate-600 mb-2">New banner:</p>
                <div className="relative inline-block">
                  <img
                    src={URL.createObjectURL(bannerFile)}
                    alt="New banner"
                    className="w-48 h-24 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => setBannerFile(null)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {removeBanner && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">Banner will be removed when you save.</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Upload New Banner (Optional)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="hidden"
                  id="banner-upload"
                />
                <label
                  htmlFor="banner-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Choose File
                </label>
                <span className="text-sm text-slate-500">
                  Recommended: 1200x600px, JPG or PNG
                </span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 disabled:opacity-70 transition-colors"
            >
              {saving ? "Saving..." : "Update Event"}
            </button>
            
            <Link
              href={`/events/${eventId}`}
              className="px-8 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </main>
      <Footer />
    </>
  );
}