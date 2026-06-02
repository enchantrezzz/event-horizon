"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthContext";
import { getUserProfile } from "@/lib/firebase";
import { QRCodeSVG } from "qrcode.react";

const HOSTED_EVENTS = [
  { id: "1", title: "Neon Nights Music Festival", date: "Apr 12", category: "Music", attendees: 847, image: "bg-gradient-to-br from-violet-600 to-indigo-700", draft: false, liked: false },
  { id: "2", title: "Tech Summit 2026", date: "Apr 20", category: "Conference", attendees: 312, image: "bg-gradient-to-br from-sky-500 to-cyan-600", draft: true, liked: true },
  { id: "3", title: "Creative Workshops Collective", date: "Apr 18", category: "Workshop", attendees: 98, image: "bg-gradient-to-br from-amber-400 to-orange-500", draft: false, liked: false },
];

export default function ProfilePage() {
  const { user } = useAuth();
  const [likes, setLikes] = useState<Set<string>>(new Set(HOSTED_EVENTS.filter(e => e.liked).map(e => e.id)));
  const [copied, setCopied] = useState(false);
  const [profileName, setProfileName] = useState<string | null>(null);
  const [profileEmail, setProfileEmail] = useState<string | null>(null);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    let cancelled = false;
    if (!user) return;

    getUserProfile(user.uid)
      .then((doc) => {
        if (cancelled) return;
        const resolvedName = doc?.displayName ?? user.displayName ?? user.email ?? null;
        setProfileName(resolvedName);
        setProfileEmail(doc?.email ?? user.email ?? null);
      })
      .catch(() => {
        if (cancelled) return;
        setProfileName(user.displayName ?? user.email ?? null);
        setProfileEmail(user.email ?? null);
      });

    return () => { cancelled = true; };
  }, [user]);

  const avatarLetter = useMemo(() => {
    const base = (profileName || profileEmail || "U").trim();
    return (base[0] || "U").toUpperCase();
  }, [profileName, profileEmail]);

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50">
        <Header />
        
        <main className="max-w-6xl mx-auto px-4 py-12">
          {/* --- HERO SECTION: THE DIGITAL PASS --- */}
          <section className="relative mb-16">
            <div className="bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row">
              
              {/* Left Side: Profile Info */}
              <div className="flex-1 p-8 md:p-12 flex flex-col justify-between text-white relative overflow-hidden">
                {/* Decorative background element */}
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-rose-500/20 to-transparent pointer-events-none" />
                
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-widest mb-8">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    Verified Member
                  </div>
                  
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white text-4xl font-black shadow-xl rotate-3">
                      {avatarLetter}
                    </div>
                    <div>
                      <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                        {profileName || "Guest User"}
                      </h1>
                      <p className="text-slate-400 font-medium mt-1">{profileEmail}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-8 border-t border-slate-800 pt-8">
                    {[["Events", "12"], ["Followers", "1.4K"], ["Following", "83"]].map(([label, val]) => (
                      <div key={label}>
                        <p className="text-2xl font-black text-white">{val}</p>
                        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-12 flex gap-3 relative z-10">
                  <Link href="/settings" className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-colors">
                    Edit Profile
                  </Link>
                  <button 
                    onClick={handleShare}
                    className="px-6 py-3 bg-slate-800 text-white rounded-2xl font-bold text-sm hover:bg-slate-700 transition-colors flex items-center gap-2"
                  >
                    {copied ? "Copied!" : "Share Profile"}
                  </button>
                </div>
              </div>

              {/* Right Side: THE QR CODE (The Focal Point) */}
              <div className="md:w-96 bg-white p-12 flex flex-col items-center justify-center relative border-l border-slate-800/10">
                {/* Visual "Punch holes" to make it look like a ticket */}
                <div className="hidden md:block absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-50 rounded-full" />
                
                <div className="text-center mb-8">
                  <h3 className="text-slate-900 font-black text-lg uppercase tracking-tighter">Fast Check-In</h3>
                  <p className="text-slate-500 text-xs font-medium">Show this at the event entrance</p>
                </div>

                <div className="relative group">
                  {/* Subtle Glow Effect */}
                  <div className="absolute -inset-4 bg-rose-500/5 rounded-[2rem] blur-xl group-hover:bg-rose-500/10 transition-colors" />
                  
                  <div className="relative bg-white p-4 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100">
                    {user?.uid ? (
                      <QRCodeSVG
                        value={user.uid}
                        size={200}
                        level={"H"}
                        includeMargin={false}
                      />
                    ) : (
                      <div className="w-[200px] h-[200px] bg-slate-50 animate-pulse rounded-xl" />
                    )}
                  </div>
                </div>

                <p className="mt-8 text-[10px] font-mono text-slate-400 uppercase tracking-[0.2em]">
                  ID: {user?.uid?.substring(0, 16) || "AUTHENTICATING..."}
                </p>
              </div>
            </div>
          </section>

          {/* --- EVENTS SECTION --- */}
          <section>
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl font-black text-slate-900">Hosted Events</h2>
                <p className="text-slate-500 text-sm mt-1">Your public portfolio of upcoming experiences</p>
              </div>
              <Link href="/dashboard" className="text-sm font-bold text-rose-500 hover:text-rose-600">
                Manage All →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {HOSTED_EVENTS.filter(e => !e.draft).map((event) => (
                <Link key={event.id} href={`/events/${event.id}`} className="group bg-white rounded-3xl p-3 border border-slate-200 hover:border-rose-200 hover:shadow-xl transition-all">
                  <div className={`aspect-[4/3] rounded-2xl mb-4 ${event.image} relative`}>
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase text-slate-900">
                      {event.category}
                    </div>
                  </div>
                  <div className="px-2 pb-2">
                    <h3 className="font-bold text-slate-900 group-hover:text-rose-500 transition-colors">{event.title}</h3>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Date</span>
                        <span className="text-xs font-bold text-slate-700">{event.date}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Attendees</span>
                        <span className="text-xs font-bold text-slate-700">{event.attendees}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </RequireAuth>
  );
}