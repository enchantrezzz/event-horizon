"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Search, Globe, Menu, User, SlidersHorizontal, Home, Music, 
  Mic, BookOpen, Users, Palette, Video, LogOut, Settings, LayoutDashboard, CalendarPlus, UserCircle
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";
import { logOut } from "@/lib/firebase";

const CATEGORIES = [
  { label: "All Events", icon: Home, href: "/" },
  { label: "Music", icon: Music, href: "/?cat=music" },
  { label: "Conferences", icon: Mic, href: "/?cat=conferences" },
  { label: "Workshops", icon: BookOpen, href: "/?cat=workshops" },
  { label: "Networking", icon: Users, href: "/?cat=networking" },
  { label: "Art & Culture", icon: Palette, href: "/?cat=art" },
  { label: "Virtual", icon: Video, href: "/?cat=virtual" },
];

export default function Header({ activeCategory = "All Events" }: { activeCategory?: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogOut = async () => {
    try {
      await logOut();
      setMenuOpen(false);
      router.push("/");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 z-50">
      {/* Top bar */}
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 text-rose-500 font-bold text-xl tracking-tight shrink-0">
          <span className="w-8 h-8 rounded-full bg-rose-500 flex items-center justify-center text-white text-[11px] font-black">eh</span>
          event horizon
        </Link>

        <div className="hidden md:flex flex-1 max-w-sm mx-auto items-center border border-gray-200 rounded-full py-2 px-4 shadow-sm hover:shadow-md transition-shadow">
          <input type="text" placeholder="Search events" className="flex-1 text-sm outline-none bg-transparent" />
          <div className="bg-rose-500 p-1.5 rounded-full text-white shrink-0">
            <Search size={14} />
          </div>
        </div>

        <div className="flex items-center gap-3 ml-auto relative" ref={menuRef}>
          <Link href="/events/create" className="hidden md:block text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-full text-sm font-semibold transition-colors">
            Host an event
          </Link>
         
          
          <div 
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 border border-gray-200 rounded-full px-3 py-1.5 hover:shadow-md cursor-pointer transition-shadow"
          >
            <Menu size={18} className="text-gray-600" />
            <div className="bg-gray-500 rounded-full p-0.5 text-white">
              <User size={16} />
            </div>
          </div>

          {/* Quick Menu Dropdown */}
          {menuOpen && (
            <div className="absolute right-0 top-14 w-64 bg-white rounded-2xl border border-gray-100 shadow-xl py-3 z-[60] animate-in fade-in slide-in-from-top-2 duration-200">
              {user ? (
                <>
                  <div className="px-5 py-2 mb-2">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.displayName || user.email}</p>
                    <p className="text-xs text-slate-500 truncate">Authenticated User</p>
                  </div>
                  <div className="h-px bg-gray-100 my-1" />
                  
                  <Link 
                    href="/dashboard" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    <LayoutDashboard size={18} className="text-slate-400" /> Dashboard
                  </Link>
                  <Link 
                    href="/profile" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    <UserCircle size={18} className="text-slate-400" /> My Profile
                  </Link>
                  <Link 
                    href="/events/create" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    <CalendarPlus size={18} className="text-slate-400" /> Host an Event
                  </Link>

                  <div className="h-px bg-gray-100 my-2" />
                  
                  <Link 
                    href="/settings" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                  >
                    <Settings size={18} className="text-slate-400" /> Account Settings
                  </Link>
                  <button 
                    onClick={handleLogOut}
                    className="w-full flex items-center gap-3 px-5 py-2.5 text-sm text-rose-500 hover:bg-rose-50 transition-colors font-semibold mt-1"
                  >
                    <LogOut size={18} /> Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    href="/login" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-900 hover:bg-slate-50 transition-colors font-bold"
                  >
                    Log In
                  </Link>
                  <Link 
                    href="/register" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors font-medium"
                  >
                    Sign Up
                  </Link>
                  <div className="h-px bg-gray-100 my-2" />
                  <Link 
                    href="/login" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors font-medium"
                  >
                    Host your home
                  </Link>
                  <Link 
                    href="/login" 
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-5 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors font-medium"
                  >
                    Help Center
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category nav */}
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-center overflow-x-auto no-scrollbar py-3">
        <div className="flex gap-7 min-w-max">
          {CATEGORIES.map(({ label, icon: Icon, href }) => (
            <Link
              key={label}
              href={href}
              className={`flex flex-col items-center gap-1.5 pb-1 text-xs font-medium transition-colors ${
                activeCategory === label
                  ? "border-b-2 border-black text-black"
                  : "text-gray-400 hover:text-black"
              }`}
            >
              <Icon size={22} />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
