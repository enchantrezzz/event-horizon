"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Html5QrcodeScanner } from "html5-qrcode";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthContext";
import { getEventById, checkInUser, getUserProfile } from "@/lib/firebase";
import type { Event, UserProfile } from "@/types";
import { ArrowLeft, Camera, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";

export default function ScanPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [lastScannedUser, setLastScannedUser] = useState<UserProfile | null>(null);
  const [scanStatus, setScanStatus] = useState<"idle" | "success" | "error" | "processing">("idle");
  const [scanMessage, setScanMessage] = useState<string | null>(null);

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (!eventId) return;

    getEventById(eventId)
      .then((e) => {
        if (!e) {
          setError("Event not found");
        } else if (user && e.createdBy !== user.uid) {
          setError("You do not have permission to scan for this event");
        } else {
          setEvent(e);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [eventId, user]);

  useEffect(() => {
    if (!event || scannerRef.current) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [event]);

  async function onScanSuccess(decodedText: string) {
    if (scanStatus === "processing") return;

    setScanStatus("processing");
    setScanMessage("Checking in...");
    setLastScannedUser(null);

    try {
      // 1. Get user profile to show who we are checking in
      const profile = await getUserProfile(decodedText);
      if (!profile) throw new Error("Invalid User QR Code");
      setLastScannedUser(profile);

      // 2. Perform check-in
      await checkInUser(eventId!, decodedText);
      
      setScanStatus("success");
      setScanMessage(`${profile.displayName || profile.email} checked in successfully!`);
      
      // Reset after 3 seconds to allow next scan
      setTimeout(() => {
        setScanStatus("idle");
        setScanMessage(null);
        setLastScannedUser(null);
      }, 3000);

    } catch (err: any) {
      setScanStatus("error");
      setScanMessage(err.message || "Check-in failed");
      
      setTimeout(() => {
        setScanStatus("idle");
        setScanMessage(null);
      }, 3000);
    }
  }

  function onScanFailure(error: any) {
    // We don't want to spam errors for every frame where a QR isn't found
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
          <Link 
            href={`/events/${eventId}`}
            className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-6 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Event
          </Link>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-slate-100">
              <h1 className="text-xl font-black text-slate-900 mb-1">Check-in Scanner</h1>
              <p className="text-sm text-slate-500">Scanning for: <span className="font-bold text-slate-700">{event?.title}</span></p>
            </div>

            {error ? (
              <div className="p-10 text-center">
                <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
                <p className="text-slate-900 font-bold">{error}</p>
                <Link href="/dashboard" className="inline-block mt-4 text-rose-500 font-bold hover:underline">Return to Dashboard</Link>
              </div>
            ) : (
              <div className="p-6">
                <div id="qr-reader" className="overflow-hidden rounded-2xl border-2 border-slate-100" />
                
                <div className="mt-8 space-y-4">
                  {scanStatus === "idle" && (
                    <div className="flex items-center justify-center gap-3 text-slate-400 py-8">
                      <Camera className="w-6 h-6" />
                      <p className="text-sm font-medium">Position user's QR code in the frame</p>
                    </div>
                  )}

                  {scanStatus !== "idle" && (
                    <div className={`p-6 rounded-2xl flex flex-col items-center text-center animate-in fade-in zoom-in duration-300 ${
                      scanStatus === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                      scanStatus === "error" ? "bg-rose-50 text-rose-700 border border-rose-100" :
                      "bg-slate-50 text-slate-700 border border-slate-100"
                    }`}>
                      {scanStatus === "success" && <CheckCircle2 className="w-10 h-10 mb-3" />}
                      {scanStatus === "error" && <XCircle className="w-10 h-10 mb-3" />}
                      {scanStatus === "processing" && <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-500 rounded-full animate-spin mb-3" />}
                      
                      <p className="font-bold">{scanMessage}</p>
                      
                      {lastScannedUser && (
                        <div className="mt-2 text-sm opacity-80">
                          <p>{lastScannedUser.displayName || lastScannedUser.email}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 bg-slate-900 rounded-2xl p-6 text-white">
            <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Instructions
            </h3>
            <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4">
              <li>Ask the attendee to show their QR code from their profile.</li>
              <li>Ensure there is enough light for the camera to read the code.</li>
              <li>Once scanned, the system will automatically check them in.</li>
              <li>Wait for the success message before scanning the next person.</li>
            </ul>
          </div>
        </main>

        <Footer />
      </div>
    </RequireAuth>
  );
}
