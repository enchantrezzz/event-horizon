"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Html5QrcodeScanner } from "html5-qrcode";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthContext";
import { listEventsByCreator, listRegistrationsForOrganizer, deleteEvent, getEventById, checkInUser, getUserProfile } from "@/lib/firebase";
import type { Event, Registration, UserProfile } from "@/types";
import { 
  LayoutDashboard, Calendar, Users, BarChart3, Plus, 
  ChevronRight, ArrowUpRight, ArrowDownRight, Users2, 
  MapPin, Clock, Edit3, MoreVertical, Search, Filter, 
  CheckCircle2, XCircle, Download, Activity, Globe, Edit, Trash2, QrCode, Camera
} from "lucide-react";

type DashboardView = "overview" | "events" | "attendees" | "analytics" | "scan";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [view, setView] = useState<DashboardView>("overview");
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  
  // Scan-related state
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [lastScannedUser, setLastScannedUser] = useState<UserProfile | null>(null);
  const [scanStatus, setScanStatus] = useState<"idle" | "success" | "error" | "processing">("idle");
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [scannerInitialized, setScannerInitialized] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        console.log("Fetching events for user:", user.uid);
        const [evs, regs] = await Promise.all([
          listEventsByCreator(user.uid),
          listRegistrationsForOrganizer(user.uid)
        ]);
        console.log("Fetched events:", evs);
        console.log("Fetched registrations:", regs);
        setEvents(evs);
        setRegistrations(regs);
      } catch (err) {
        console.error("Dashboard data fetch failed", err);
        // Show error to user
        if (err instanceof Error) {
          console.error("Error details:", err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Effect to handle event selection for scanning
  useEffect(() => {
    if (selectedEventId && events.length > 0) {
      const event = events.find(e => e.id === selectedEventId);
      setSelectedEvent(event || null);
    }
  }, [selectedEventId, events]);

  // Effect to initialize QR scanner when scan view is active and event is selected
  useEffect(() => {
    if (view !== "scan" || !selectedEvent || scannerRef.current || scannerInitialized) return;

    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = scanner;
    setScannerInitialized(true);

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
        setScannerInitialized(false);
      }
    };
  }, [view, selectedEvent, scannerInitialized]);

  // Cleanup scanner when leaving scan view
  useEffect(() => {
    if (view !== "scan" && scannerRef.current) {
      scannerRef.current.clear().catch(console.error);
      scannerRef.current = null;
      setScannerInitialized(false);
    }
  }, [view]);

  async function onScanSuccess(decodedText: string) {
    if (scanStatus === "processing" || !selectedEventId) return;

    setScanStatus("processing");
    setScanMessage("Checking in...");
    setLastScannedUser(null);

    try {
      // 1. Get user profile to show who we are checking in
      const profile = await getUserProfile(decodedText);
      if (!profile) throw new Error("Invalid User QR Code");
      setLastScannedUser(profile);

      // 2. Perform check-in
      await checkInUser(selectedEventId, decodedText);
      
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

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const totalAttendees = registrations.length;
    const checkIns = registrations.filter(r => r.attended).length;
    const checkInRate = totalAttendees > 0 ? ((checkIns / totalAttendees) * 100).toFixed(1) : 0;
    
    return {
      totalEvents,
      totalAttendees,
      checkIns,
      checkInRate,
      publishedEvents: events.filter(e => e.status === 'published').length
    };
  }, [events, registrations]);

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRegistrations = registrations.filter(r => {
    const event = events.find(e => e.id === r.eventId);
    return event?.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
           r.userId.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleDeleteEvent = async (eventId: string, eventTitle: string) => {
    if (!user) return;
    
    const confirmMessage = `Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`;
    if (!confirm(confirmMessage)) return;

    setDeleteLoading(eventId);
    try {
      await deleteEvent(eventId);
      toast.success("Event deleted successfully");
      // Remove the event from local state
      setEvents(prev => prev.filter(e => e.id !== eventId));
      // Remove related registrations from local state
      setRegistrations(prev => prev.filter(r => r.eventId !== eventId));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete event");
    } finally {
      setDeleteLoading(null);
    }
  };

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: stats.totalEvents, icon: Calendar, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Total Registrations", value: stats.totalAttendees, icon: Users, color: "text-rose-600", bg: "bg-rose-50" },
          { label: "Check-in Rate", value: `${stats.checkInRate}%`, icon: BarChart3, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Active Events", value: stats.publishedEvents, icon: Activity, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((card) => (
          <div key={card.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className={`w-10 h-10 ${card.bg} ${card.color} rounded-xl flex items-center justify-center mb-4`}>
              <card.icon size={20} />
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-wider">{card.label}</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Events */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900">Recent Events</h2>
            <button onClick={() => setView("events")} className="text-xs font-bold text-rose-500 hover:underline">View All</button>
          </div>
          <div className="divide-y divide-slate-50">
            {events.slice(0, 3).map(event => (
              <div key={event.id} className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border border-slate-200">
                  {event.banner?.url ? <img src={event.banner.url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><Calendar size={18} /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{event.title}</h4>
                  <p className="text-xs text-slate-500">{event.attendeeCount} attendees</p>
                </div>
                <Link href={`/events/${event.id}`} className="p-2 text-slate-400 hover:text-slate-900"><ChevronRight size={18} /></Link>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900">Recent Activity</h2>
            <button onClick={() => setView("attendees")} className="text-xs font-bold text-rose-500 hover:underline">View All</button>
          </div>
          <div className="divide-y divide-slate-50">
            {registrations.slice(0, 5).map(reg => {
              const event = events.find(e => e.id === reg.eventId);
              return (
                <div key={reg.id} className="p-4 flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${reg.attended ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                    {reg.attended ? <CheckCircle2 size={14} /> : <Users size={14} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-900">
                      <span className="font-bold">New Registration</span> for {event?.title || "Event"}
                    </p>
                    <p className="text-[10px] text-slate-500">{reg.registeredAt.toLocaleDateString()} at {reg.registeredAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderEvents = () => (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-lg font-black text-slate-900">Manage Events</h2>
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search your events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>
      </div>
      <div className="divide-y divide-slate-50">
        {filteredEvents.map((event) => (
          <div key={event.id} className="p-6 hover:bg-slate-50/50 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 group">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
              {event.banner?.url ? <img src={event.banner.url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300"><Calendar size={24} /></div>}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                  event.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {event.status}
                </span>
                <span className="text-xs text-slate-400 font-medium">{event.category}</span>
              </div>
              <h3 className="font-bold text-slate-900 group-hover:text-rose-500 transition-colors truncate">{event.title}</h3>
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><MapPin size={12} /> {event.location}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {event.startAt.toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-6 sm:px-4">
              <div className="text-center shrink-0">
                <p className="text-sm font-black text-slate-900">{event.attendeeCount}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Attendees</p>
              </div>
              <div className="flex items-center gap-2">
                <Link href={`/events/${event.id}/edit`} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all" title="Edit Event">
                  <Edit size={18} />
                </Link>
                <button 
                  onClick={() => handleDeleteEvent(event.id, event.title)}
                  disabled={deleteLoading === event.id}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-70" 
                  title="Delete Event"
                >
                  {deleteLoading === event.id ? (
                    <span className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                  ) : (
                    <Trash2 size={18} />
                  )}
                </button>
                <Link href={`/events/${event.id}`} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all" title="View Event">
                  <ChevronRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAttendees = () => (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">Attendee Directory</h2>
          <p className="text-xs text-slate-500 font-medium">Tracking all {registrations.length} registrations</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search people or events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none"
            />
          </div>
          <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"><Download size={18} /></button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Participant</th>
              <th className="px-6 py-4">Event</th>
              <th className="px-6 py-4">Registered</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredRegistrations.map((reg) => {
              const event = events.find(e => e.id === reg.eventId);
              return (
                <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{reg.userId.split('_')[0]}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{event?.title || "Unknown Event"}</td>
                  <td className="px-6 py-4 text-xs text-slate-500 font-medium">{reg.registeredAt.toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      reg.attended ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {reg.attended ? 'Attended' : 'Confirmed'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const analyticsData = useMemo(() => {
    // Calculate category distribution
    const categoryCount: Record<string, number> = {};
    events.forEach(e => {
      categoryCount[e.category] = (categoryCount[e.category] || 0) + 1;
    });
    
    const totalEvents = events.length || 1;
    const categoryStats = Object.entries(categoryCount).map(([label, count]) => ({
      label,
      value: Math.round((count / totalEvents) * 100),
      count,
      color: label.toLowerCase() === 'music' ? 'bg-rose-500' : 
             label.toLowerCase() === 'workshop' ? 'bg-blue-500' : 
             label.toLowerCase() === 'art & culture' ? 'bg-emerald-500' : 
             label.toLowerCase() === 'sports' ? 'bg-amber-500' :
             label.toLowerCase() === 'conference' ? 'bg-purple-500' :
             label.toLowerCase() === 'networking' ? 'bg-cyan-500' :
             label.toLowerCase() === 'virtual' ? 'bg-indigo-500' :
             label.toLowerCase() === 'food & drink' ? 'bg-orange-500' : 'bg-slate-400'
    })).sort((a, b) => b.value - a.value);

    // Calculate age requirement distribution
    const ageCount: Record<string, number> = {};
    events.forEach(e => {
      ageCount[e.ageRequirement] = (ageCount[e.ageRequirement] || 0) + 1;
    });
    
    const ageStats = Object.entries(ageCount).map(([label, count]) => ({
      label,
      value: Math.round((count / totalEvents) * 100),
      count,
      color: label === 'All ages' ? 'bg-green-500' : 
             label === '18+' ? 'bg-yellow-500' : 
             label === '21+' ? 'bg-red-500' : 
             label === 'Under 18' ? 'bg-blue-500' : 'bg-slate-400'
    })).sort((a, b) => b.value - a.value);

    // Calculate registrations over last 7 days
    const now = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    const dailyRegistrations = last7Days.map(date => {
      const count = registrations.filter(r => {
        const regDate = new Date(r.registeredAt);
        return regDate.toDateString() === date.toDateString();
      }).length;
      return count;
    });

    const maxCount = Math.max(...dailyRegistrations, 1);
    const chartData = dailyRegistrations.map((count, i) => ({
      height: (count / maxCount) * 100,
      label: last7Days[i].toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count
    }));

    // Calculate event status distribution
    const statusCount: Record<string, number> = {};
    events.forEach(e => {
      statusCount[e.status] = (statusCount[e.status] || 0) + 1;
    });

    const statusStats = Object.entries(statusCount).map(([label, count]) => ({
      label,
      value: Math.round((count / totalEvents) * 100),
      count,
      color: label === 'published' ? 'bg-green-500' : 
             label === 'draft' ? 'bg-yellow-500' : 
             label === 'completed' ? 'bg-blue-500' : 
             label === 'cancelled' ? 'bg-red-500' : 'bg-slate-400'
    })).sort((a, b) => b.value - a.value);

    // Calculate attendance rate
    const attendedCount = registrations.filter(r => r.attended).length;
    const attendanceRate = registrations.length > 0 ? Math.round((attendedCount / registrations.length) * 100) : 0;

    // Calculate average event capacity utilization
    const eventsWithLimits = events.filter(e => e.participantLimit && e.participantLimit > 0);
    const avgCapacityUtilization = eventsWithLimits.length > 0 
      ? Math.round(eventsWithLimits.reduce((sum, e) => sum + ((e.attendeeCount / (e.participantLimit || 1)) * 100), 0) / eventsWithLimits.length)
      : 0;

    // Calculate unique participants
    const uniqueUsers = new Set(registrations.map(r => r.userId)).size;

    // Calculate most popular event
    const mostPopularEvent = events.reduce((prev, current) => 
      (current.attendeeCount > prev.attendeeCount) ? current : prev, 
      events[0] || null
    );

    return { 
      categoryStats, 
      ageStats, 
      statusStats, 
      chartData, 
      uniqueUsers, 
      attendanceRate,
      avgCapacityUtilization,
      mostPopularEvent
    };
  }, [events, registrations]);

  const renderScan = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Event Selection */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-lg font-black text-slate-900 mb-4">Select Event to Scan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.filter(e => e.status === 'published').map((event) => (
            <button
              key={event.id}
              onClick={() => {
                setSelectedEventId(event.id);
                // Reset scanner state when switching events
                if (scannerRef.current) {
                  scannerRef.current.clear().catch(console.error);
                  scannerRef.current = null;
                  setScannerInitialized(false);
                }
                setScanStatus("idle");
                setScanMessage(null);
                setLastScannedUser(null);
              }}
              className={`p-4 rounded-2xl border-2 transition-all text-left ${
                selectedEventId === event.id
                  ? "border-rose-500 bg-rose-50"
                  : "border-slate-200 hover:border-slate-300 bg-white"
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden border border-slate-200">
                  {event.banner?.url ? (
                    <img src={event.banner.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <Calendar size={20} />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 truncate text-sm">{event.title}</h3>
                  <p className="text-xs text-slate-500">{event.attendeeCount} attendees</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> {event.location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {event.startAt.toLocaleDateString()}
                </span>
              </div>
            </button>
          ))}
        </div>
        
        {events.filter(e => e.status === 'published').length === 0 && (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No published events available for scanning</p>
            <Link href="/events/create" className="inline-block mt-2 text-rose-500 font-bold hover:underline">
              Create your first event
            </Link>
          </div>
        )}
      </div>

      {/* Scanner Interface */}
      {selectedEvent && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-black text-slate-900 mb-1">Check-in Scanner</h2>
            <p className="text-sm text-slate-500">
              Scanning for: <span className="font-bold text-slate-700">{selectedEvent.title}</span>
            </p>
          </div>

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
        </div>
      )}

      {/* Instructions */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Instructions
        </h3>
        <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4">
          <li>Select an event from the list above to start scanning.</li>
          <li>Ask the attendee to show their QR code from their profile.</li>
          <li>Ensure there is enough light for the camera to read the code.</li>
          <li>Once scanned, the system will automatically check them in.</li>
          <li>Wait for the success message before scanning the next person.</li>
        </ul>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Attendance Rate", value: `${analyticsData.attendanceRate}%`, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Unique Participants", value: analyticsData.uniqueUsers, icon: Users2, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Avg Capacity Used", value: `${analyticsData.avgCapacityUtilization}%`, icon: BarChart3, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Most Popular", value: analyticsData.mostPopularEvent?.attendeeCount || 0, icon: ArrowUpRight, color: "text-rose-600", bg: "bg-rose-50" },
        ].map((card) => (
          <div key={card.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className={`w-10 h-10 ${card.bg} ${card.color} rounded-xl flex items-center justify-center mb-4`}>
              <card.icon size={20} />
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-wider">{card.label}</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Registration Trend Chart */}
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-6">Registration Trend (Last 7 Days)</h3>
          <div className="h-64 w-full bg-slate-50 rounded-2xl flex items-end justify-between p-6 gap-2">
            {analyticsData.chartData.map((data, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative">
                <div className="w-full bg-rose-500/10 rounded-t-lg relative group-hover:bg-rose-500/20 transition-all" style={{ height: `${data.height || 5}%` }}>
                  <div className="absolute bottom-0 w-full bg-rose-500 rounded-t-lg transition-all" style={{ height: `${data.height * 0.7 || 5}%` }} />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-2 py-1 rounded text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {data.count} reg{data.count !== 1 ? 's' : ''}
                  </div>
                </div>
                <span className="text-[10px] font-black text-slate-400">{data.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-6">Event Categories</h3>
          <div className="space-y-4">
            {analyticsData.categoryStats.length > 0 ? (
              analyticsData.categoryStats.map(item => (
                <div key={item.label} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-slate-900 capitalize">{item.label}</span>
                    <span className="text-slate-500">{item.count} ({item.value}%)</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`${item.color} h-full rounded-full transition-all`} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No events yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Age Requirements */}
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-6">Age Requirements</h3>
          <div className="space-y-4">
            {analyticsData.ageStats.length > 0 ? (
              analyticsData.ageStats.map(item => (
                <div key={item.label} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-slate-900">{item.label}</span>
                    <span className="text-slate-500">{item.count} ({item.value}%)</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`${item.color} h-full rounded-full transition-all`} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No events yet</p>
            )}
          </div>
        </div>

        {/* Event Status */}
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-6">Event Status</h3>
          <div className="space-y-4">
            {analyticsData.statusStats.length > 0 ? (
              analyticsData.statusStats.map(item => (
                <div key={item.label} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-slate-900 capitalize">{item.label}</span>
                    <span className="text-slate-500">{item.count} ({item.value}%)</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`${item.color} h-full rounded-full transition-all`} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No events yet</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Enhanced Audience Insights */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-2">Audience Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div>
              <p className="text-slate-400 text-sm font-medium mb-1">Total Participants</p>
              <p className="text-3xl font-black text-white">{analyticsData.uniqueUsers}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium mb-1">Attendance Rate</p>
              <p className="text-3xl font-black text-emerald-400">{analyticsData.attendanceRate}%</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-medium mb-1">Most Popular Event</p>
              <p className="text-lg font-bold text-rose-400 truncate">
                {analyticsData.mostPopularEvent?.title || "No events yet"}
              </p>
              <p className="text-sm text-slate-400">
                {analyticsData.mostPopularEvent?.attendeeCount || 0} attendees
              </p>
            </div>
          </div>
          <p className="text-slate-400 text-sm max-w-2xl mb-6 font-medium">
            You have {analyticsData.uniqueUsers} unique participant{analyticsData.uniqueUsers !== 1 ? 's' : ''} across {stats.totalEvents} event{stats.totalEvents !== 1 ? 's' : ''}. 
            {stats.totalAttendees > 0 && ` Average ${(stats.totalAttendees / stats.totalEvents).toFixed(1)} registrations per event.`}
            {analyticsData.avgCapacityUtilization > 0 && ` Your events are ${analyticsData.avgCapacityUtilization}% full on average.`}
          </p>
          <button className="flex items-center gap-2 bg-white text-slate-900 px-6 py-3 rounded-xl font-black text-sm hover:bg-slate-50 transition-colors">
            <Globe size={18} /> Export Analytics
          </button>
        </div>
        <div className="absolute top-0 right-0 p-10 opacity-20 transform translate-x-1/4 -translate-y-1/4">
          <BarChart3 size={300} strokeWidth={1} />
        </div>
      </div>
    </div>
  );

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        
        <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:w-64 shrink-0">
            {/* Quick Links */}
            <div className="mb-6 flex items-center gap-2">
              <Link href="/profile" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">
                My Profile
              </Link>
              <span className="text-slate-300">•</span>
              <Link href="/settings" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">
                Settings
              </Link>
            </div>
            <nav className="space-y-1 sticky top-24">
              {[
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "events", label: "My Events", icon: Calendar },
                { id: "attendees", label: "Attendees", icon: Users },
                { id: "scan", label: "Scan Attendees", icon: QrCode },
                { id: "analytics", label: "Analytics", icon: BarChart3 },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id as DashboardView)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    view === item.id 
                      ? "bg-white text-rose-500 shadow-sm border border-slate-100" 
                      : "text-slate-500 hover:bg-white/50"
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </button>
              ))}
              
              <div className="pt-8 px-4">
                <div className="p-5 bg-slate-900 rounded-2xl text-white">
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Creator Pro</p>
                  <p className="text-sm font-bold mb-4 leading-snug text-slate-200">Unlock custom branding for your event pages.</p>
                  <button className="w-full bg-rose-500 text-white py-2.5 rounded-xl text-xs font-black hover:bg-rose-600 transition-colors">
                    Upgrade Now
                  </button>
                </div>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0 space-y-8">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-900 capitalize">{view} Dashboard</h1>
                <p className="text-sm text-slate-500 mt-1 font-medium">
                  {view === 'overview' && "Manage your events and track attendee growth."}
                  {view === 'events' && "Detailed list of all your created events."}
                  {view === 'attendees' && "Directory of everyone registered for your events."}
                  {view === 'scan' && "Scan QR codes to check in attendees to your events."}
                  {view === 'analytics' && "Insights and metrics for your event performance."}
                </p>
              </div>
              <Link 
                href="/events/create"
                className="inline-flex items-center justify-center gap-2 bg-rose-500 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20"
              >
                <Plus size={18} /> Create New Event
              </Link>
            </div>

            {loading ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-20 flex items-center justify-center min-h-[400px]">
                <div className="w-10 h-10 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
              </div>
            ) : (
              <>
                {view === "overview" && renderOverview()}
                {view === "events" && renderEvents()}
                {view === "attendees" && renderAttendees()}
                {view === "scan" && renderScan()}
                {view === "analytics" && renderAnalytics()}
              </>
            )}
          </main>
        </div>
        
        <Footer />
      </div>
    </RequireAuth>
  );
}
