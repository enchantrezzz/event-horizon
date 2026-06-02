"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getEventById, registerForEvent, isUserRegistered, cancelRegistration } from "@/lib/firebase";
import { useAuth } from "@/components/auth/AuthContext";
import type { Event } from "@/types";
import { Calendar, Clock, Hourglass, Zap, Check, MapPin, QrCode } from "lucide-react";

const META_CARDS = [
  { label: "When", Icon: Calendar, bg: "bg-blue-50", color: "text-blue-600" },
  { label: "Time", Icon: Clock, bg: "bg-orange-50", color: "text-orange-600" },
  { label: "Deadline", Icon: Hourglass, bg: "bg-red-50", color: "text-red-600" },
  { label: "Type", Icon: Zap, bg: "bg-purple-50", color: "text-purple-600" },
];

const PERKS = [
  "Entry to the event",
  "Networking opportunities",
  "Community engagement",
];

export default function EventDetailPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [eventLoading, setEventLoading] = useState(true);
  const [eventError, setEventError] = useState<string | null>(null);

  const [claimLoading, setClaimLoading] = useState(false);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;
    
    const fetchEventAndStatus = async () => {
      setEventLoading(true);
      setEventError(null);
      
      try {
        const [e, isReg] = await Promise.all([
          getEventById(eventId),
          user ? isUserRegistered(eventId, user.uid) : Promise.resolve(false)
        ]);

        if (cancelled) return;
        setEvent(e);
        setClaimed(isReg);
        if (!e) setEventError("Event not found.");
      } catch (err) {
        if (cancelled) return;
        setEventError(err instanceof Error ? err.message : "Failed to load event.");
      } finally {
        if (!cancelled) setEventLoading(false);
      }
    };

    fetchEventAndStatus();
    
    return () => {
      cancelled = true;
    };
  }, [eventId, user]);

  const whenLabel = event 
    ? event.startAt.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "—";

  const timeLabel = event 
    ? event.startAt.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

  const deadlineLabel = event 
    ? event.startAt.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
      })
    : "—";

  const handleClaim = async () => {
    if (!user) {
      toast.error("Please log in to claim your spot!");
      return;
    }
    if (!eventId) return;

    setClaimLoading(true);
    try {
      await registerForEvent(eventId, user.uid);
      setClaimed(true);
      toast.success("Spot claimed successfully! 🎉");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to register");
    } finally {
      setClaimLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!user || !eventId) return;
    if (!confirm("Are you sure you want to cancel your spot?")) return;

    setClaimLoading(true);
    try {
      await cancelRegistration(eventId, user.uid);
      setClaimed(false);
      toast.success("Registration cancelled successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to cancel");
    } finally {
      setClaimLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main>
        {eventError ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-700 text-sm">
              {eventError}
            </div>
          </div>
        ) : null}

        {/* Hero */}
        <div className="relative h-[50vh] min-h-[320px] bg-gradient-to-br from-violet-700 to-indigo-900 overflow-hidden">
          {event?.banner?.url ? (
            <img
              src={event.banner.url}
              alt="Event banner"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : null}
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute bottom-8 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 bg-amber-400 text-amber-900 text-xs font-bold rounded-full">🔥 Trending</span>
              <span className="px-2.5 py-1 bg-white/20 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
                {event?.category ?? "Music"}
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
              {eventLoading ? "Loading…" : (event?.title ?? "Event")}
            </h1>
            <p className="text-slate-300 mt-2 text-sm">
              {event?.location ? event.location : ""}
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Left content */}
            <div className="flex-1 min-w-0">
              {/* Meta cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
                {META_CARDS.map((card) => {
                  const value =
                    card.label === "When"
                      ? whenLabel
                      : card.label === "Time"
                        ? timeLabel
                        : card.label === "Deadline"
                          ? deadlineLabel
                          : event?.category ?? "General";
                  return (
                  <div key={card.label} className={`${card.bg} rounded-2xl p-4`}>
                    <card.Icon className={`w-6 h-6 ${card.color} mb-2`} />
                    <p className="text-xs text-slate-500 font-medium">{card.label}</p>
                    <p className={`font-bold text-sm ${card.color} mt-0.5`}>{value}</p>
                  </div>
                  );
                })}
              </div>

              {/* About */}
              <section className="mb-10">
                <h2 className="text-xl font-bold text-slate-900 mb-4">About this event</h2>
                <p className="text-slate-600 leading-relaxed text-sm">
                  {event?.description ??
                    "Event details will appear here once the organizer adds them."}
                </p>

                <h3 className="font-bold text-slate-900 mt-6 mb-3 text-sm">What's included</h3>
                <ul className="space-y-2">
                  {PERKS.map((perk) => (
                    <li key={perk} className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Location */}
              <section className="mb-10">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Location</h2>
                <div className="bg-slate-100 rounded-2xl aspect-[16/6] flex items-center justify-center text-slate-400 text-sm gap-2">
                  <MapPin className="w-5 h-5" /> View on Map
                </div>
                <p className="text-sm text-slate-600 mt-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400" /> {event?.location ?? "Location not specified"}
                </p>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="lg:w-80 flex-shrink-0">
              <div className="sticky top-24 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-2xl font-black text-slate-900">Free</p>
                  <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-full">
                    <Zap className="w-3.5 h-3.5" /> Express Entry
                  </span>
                </div>
                <p className="text-slate-500 text-xs mb-5">Free event · Limited spots remaining</p>

                <div className="flex flex-col gap-3">
                  {user?.uid === event?.createdBy && (
                    <Link
                      href={`/events/${eventId}/scan`}
                      className="w-full py-3.5 font-bold rounded-xl transition-all flex items-center justify-center gap-2 bg-slate-900 text-white hover:bg-slate-800"
                    >
                      <QrCode className="w-5 h-5" /> Scan Attendees
                    </Link>
                  )}
                  <button
                    onClick={handleClaim}
                    disabled={claimLoading || claimed}
                    className={`w-full py-3.5 font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${
                      claimed
                        ? "bg-emerald-500 text-white cursor-default"
                        : "bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-70"
                    }`}
                  >
                    {claimLoading && !claimed ? (
                      <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing…</>
                    ) : claimed ? (
                      <><Check className="w-5 h-5" /> Spot Claimed!</>
                    ) : (
                      "Claim My Spot"
                    )}
                  </button>

                  {claimed && (
                    <button
                      onClick={handleCancel}
                      disabled={claimLoading}
                      className="w-full py-2.5 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors uppercase tracking-widest"
                    >
                      {claimLoading ? "Processing…" : "Cancel My Ticket"}
                    </button>
                  )}
                </div>

                <p className="text-center text-xs text-slate-400 mt-3">Free cancellation up to 48 hours before</p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
