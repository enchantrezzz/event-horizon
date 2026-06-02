"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import RequireAuth from "@/components/auth/RequireAuth";
import { useRouter } from "next/navigation";
import { createEvent } from "@/lib/firebase";
import { FormState, AgeOption, CategoryOption } from "./types";
import { toast } from "sonner";

const CATEGORIES: CategoryOption[] = ["Music", "Conference", "Workshop", "Networking", "Art & Culture", "Virtual", "Sports", "Food & Drink"];
const AGE_OPTIONS: AgeOption[] = ["All ages", "18+", "21+", "Under 18"];

export default function CreateEventPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    title: "", category: "", bannerFile: null, bannerPreview: null,
    description: "", location: "", date: "", time: "",
    ageRequirement: "All ages", videoLink: "", participantLimit: "", autoClose: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleBanner = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setForm((f) => ({ ...f, bannerFile: file, bannerPreview: url }));
  }, []);

  const submit = async () => {
    if (!form.title || !form.category || !form.description || !form.location) {
      toast.error("Missing required fields", {
        description: "Please fill in: title, category, description, and location.",
      });
      return;
    }

    const startAt = new Date(`${form.date}T${form.time}`);

    const participantLimit = form.participantLimit
      ? Math.max(1, Number(form.participantLimit))
      : null;

    setSubmitting(true);
    const loadingToast = toast.loading("Creating your event...", {
      description: "Uploading banner and saving details.",
    });
    
    try {
      const eventId = await createEvent(
        {
          title: form.title,
          category: form.category,
          description: form.description,
          location: form.location,
          startAt,
          ageRequirement: form.ageRequirement,
          videoLink: form.videoLink || undefined,
          participantLimit: participantLimit && Number.isFinite(participantLimit) ? participantLimit : null,
          autoClose: form.autoClose,
          status: "published",
          attendeeCount: 0
        },
        {
          bannerFile: form.bannerFile,
          bannerContentType: form.bannerFile?.type,
        }
      );
      toast.success("Event published!", {
        description: `${form.title} is now live and ready for attendees.`,
        id: loadingToast,
      });
      router.push(`/events/${eventId}`);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to create event.";
      toast.error("Failed to create event", {
        description: message,
        id: loadingToast,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <RequireAuth>
      <>
        <Header />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
          <h1 className="text-2xl font-black text-slate-900 mb-2">Create your event</h1>
          <p className="text-slate-500 text-sm mb-8">Fill in the details below to publish your event.</p>

          <div className="space-y-6">
            {/* Title & Category - 2 columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Event Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={set("title")}
                  placeholder="e.g. Neon Nights Music Festival"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Category</label>
                <select
                  value={form.category}
                  onChange={set("category")}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white"
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Banner upload */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Event Banner</label>
              {form.bannerPreview ? (
                <div className="relative rounded-xl overflow-hidden aspect-video">
                  <img src={form.bannerPreview} alt="Banner preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                    <button onClick={() => setForm((f) => ({ ...f, bannerFile: null, bannerPreview: null }))} className="px-4 py-2 bg-white text-slate-800 text-sm font-semibold rounded-xl">
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors border-slate-200 hover:border-rose-300"
                  onClick={() => fileRef.current?.click()}
                >
                  <p className="text-2xl mb-2">🖼️</p>
                  <p className="text-sm font-semibold text-slate-700">Click to <span className="text-rose-500">browse</span> for an image</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP · Max 10 MB</p>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleBanner(e.target.files[0])} />
                </div>
              )}
            </div>

            {/* Description & Location - 2 columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={set("description")}
                  rows={6}
                  placeholder="Tell people what to expect at your event…"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Location</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">📍</span>
                  <input type="text" value={form.location} onChange={set("location")} placeholder="Search for a venue" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100" />
                </div>
                <div className="mt-2 bg-slate-100 rounded-xl h-[calc(100%-3rem)] flex items-center justify-center text-slate-400 text-xs">
                  Map preview
                </div>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Date</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">📅</span>
                  <input type="date" value={form.date} onChange={set("date")} className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Time</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">⏰</span>
                  <input type="time" value={form.time} onChange={set("time")} className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 bg-white" />
                </div>
              </div>
            </div>

            {/* Age requirement & Video link - 2 columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Age Requirement</label>
                <div className="flex gap-2 flex-wrap">
                  {AGE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, ageRequirement: opt }))}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${form.ageRequirement === opt
                          ? "bg-rose-500 text-white border-rose-500"
                          : "bg-white text-slate-600 border-slate-200 hover:border-rose-300"
                        }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Video Link <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base">▶️</span>
                  <input type="url" value={form.videoLink} onChange={set("videoLink")} placeholder="YouTube or Vimeo URL" className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100" />
                </div>
              </div>
            </div>

            {/* Participant limit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Participant Limit <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  value={form.participantLimit}
                  onChange={set("participantLimit")}
                  disabled={form.autoClose}
                  placeholder="e.g. 500"
                  min="1"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100 disabled:opacity-50"
                />
                <label className="flex items-center gap-2 cursor-pointer flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, autoClose: !f.autoClose }))}
                    className={`relative w-10 h-6 rounded-full transition-colors ${form.autoClose ? "bg-rose-500" : "bg-slate-200"}`}
                  >
                    <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.autoClose ? "translate-x-4" : ""}`} />
                  </button>
                  <span className="text-xs text-slate-600">Auto close</span>
                </label>
              </div>
            </div>

            {/* Info banner */}
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex gap-3 text-sm text-rose-700">
              <span className="flex-shrink-0 text-rose-500">ℹ️</span>
              <p>Events with a participant limit sell out faster. Auto-close pauses ticket sales when the limit is reached.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-10">
            <button
              onClick={() => submit()}
              disabled={submitting}
              className="w-full py-3.5 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 disabled:opacity-70 transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Publishing…</>
              ) : "Publish Event"}
            </button>
          </div>
        </main>
      </>
    </RequireAuth>
  );
}
