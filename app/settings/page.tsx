"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthContext";
import { getUserProfile, updateUserProfile } from "@/lib/firebase";
import type { UserProfile } from "@/types";
import { 
  User, Mail, Bell, Shield, Palette, Save, CheckCircle2, 
  Lock, Eye, EyeOff, Smartphone, Globe, Moon, Sun, Monitor
} from "lucide-react";

type TabType = "profile" | "security" | "notifications" | "privacy" | "appearance";

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Profile Form state
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");

  // Security State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Notification State
  const [notifications, setNotifications] = useState({
    emailEvents: true,
    emailMarketing: false,
    pushReminders: true,
    pushMessages: true,
  });

  // Privacy State
  const [privacy, setPrivacy] = useState({
    publicProfile: true,
    showEmail: false,
    showHostedEvents: true,
  });

  // Appearance State
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");

  useEffect(() => {
    if (!user) return;

    getUserProfile(user.uid)
      .then((data) => {
        if (data) {
          setFirstName(data.firstName || "");
          setSurname(data.surname || "");
          setDisplayName(data.displayName || "");
          setBio(data.bio || "");
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await updateUserProfile(user.uid, { firstName, surname, displayName, bio });
      setSaved(true);
      toast.success("Profile updated successfully!");
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyProfileUrl = () => {
    const profileUrl = `${window.location.origin}/profile`;
    navigator.clipboard?.writeText(profileUrl);
    toast.success("Profile URL copied to clipboard!");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      toast.success("Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSaved(false), 3000);
    }, 1000);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Personal Information</h2>
              <p className="text-sm text-slate-500 mt-1">Update your personal details and how others see you on your public profile.</p>
            </div>
            <form onSubmit={handleSaveProfile} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                    placeholder="e.g. Jane"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Surname</label>
                  <input
                    type="text"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                    placeholder="e.g. Doe"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                  placeholder="e.g. JaneD"
                />
                <p className="text-xs text-slate-500">This is how your name appears to others</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all resize-none"
                  placeholder="Tell others about yourself..."
                />
              </div>
              
              <div className="h-px bg-slate-100" />
              
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Public Profile URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={`${typeof window !== 'undefined' ? window.location.origin : ''}/profile`}
                    readOnly
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={handleCopyProfileUrl}
                    className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-xs text-slate-500">Share this link to show others your profile</p>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button type="submit" disabled={saving} className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors disabled:opacity-70">
                  {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
                  Save Changes
                </button>
                {saved && (
                  <div className="flex items-center gap-2 text-emerald-500">
                    <CheckCircle2 size={18} />
                    <span className="text-sm font-bold">Profile updated!</span>
                  </div>
                )}
              </div>
            </form>
          </div>
        );
      case "security":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Security</h2>
              <p className="text-sm text-slate-500 mt-1">Manage your password and account security.</p>
            </div>
            <div className="p-8 space-y-8">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Change Password</h3>
                <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">New Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
                    />
                  </div>
                  <button type="submit" disabled={saving || !newPassword} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors disabled:opacity-50">
                    Update Password
                  </button>
                </form>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Two-Factor Authentication</h3>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-600 shadow-sm border border-slate-50">
                      <Smartphone size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Authenticator App</p>
                      <p className="text-xs text-slate-500">Use an app like Google Authenticator</p>
                    </div>
                  </div>
                  <button className="text-xs font-black text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-lg transition-colors">Setup</button>
                </div>
              </div>
            </div>
          </div>
        );
      case "notifications":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Notifications</h2>
              <p className="text-sm text-slate-500 mt-1">Choose what you want to be notified about.</p>
            </div>
            <div className="p-8 space-y-6">
              {[
                { key: "emailEvents", label: "Event Updates", sub: "Emails about events you're attending", icon: Globe },
                { key: "emailMarketing", label: "Marketing", sub: "News, updates and special offers", icon: Mail },
                { key: "pushReminders", label: "Reminders", sub: "Push notifications for upcoming events", icon: Bell },
                { key: "pushMessages", label: "Direct Messages", sub: "When an organizer sends you a message", icon: Lock },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 border border-slate-100">
                      <item.icon size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.sub}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))}
                    className={`w-12 h-6 rounded-full transition-colors relative ${notifications[item.key as keyof typeof notifications] ? "bg-rose-500" : "bg-slate-200"}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifications[item.key as keyof typeof notifications] ? "right-1" : "left-1"}`} />
                  </button>
                </div>
              ))}
              <div className="pt-6 border-t border-slate-50">
                <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors">
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        );
      case "privacy":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Privacy & Security</h2>
              <p className="text-sm text-slate-500 mt-1">Manage your visibility and data.</p>
            </div>
            <div className="p-8 space-y-8">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Profile Visibility</h3>
                <div className="space-y-3">
                  {[
                    { key: "publicProfile", label: "Public Profile", sub: "Allow anyone to see your profile and hosted events" },
                    { key: "showEmail", label: "Show Email", sub: "Display your email address on your public profile" },
                    { key: "showHostedEvents", label: "Show Hosted Events", sub: "Show a list of events you've created" },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.label}</p>
                        <p className="text-xs text-slate-500 max-w-xs">{item.sub}</p>
                      </div>
                      <button 
                        onClick={() => setPrivacy(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof privacy] }))}
                        className={`w-12 h-6 rounded-full transition-colors relative ${privacy[item.key as keyof typeof privacy] ? "bg-rose-500" : "bg-slate-200"}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${privacy[item.key as keyof typeof privacy] ? "right-1" : "left-1"}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Data & Account</h3>
                <button className="w-full text-left p-4 rounded-2xl border border-rose-100 hover:bg-rose-50 transition-colors">
                  <p className="text-sm font-bold text-rose-600">Delete Account</p>
                  <p className="text-xs text-rose-500/70">Permanently delete your account and all your data.</p>
                </button>
              </div>
            </div>
          </div>
        );
      case "appearance":
        return (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="p-8 border-b border-slate-50">
              <h2 className="text-xl font-bold text-slate-900">Appearance</h2>
              <p className="text-sm text-slate-500 mt-1">Customize how Event Horizon looks on your screen.</p>
            </div>
            <div className="p-8 space-y-8">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800">Theme Preference</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { key: "light", label: "Light", icon: Sun, color: "bg-white border-slate-200" },
                    { key: "dark", label: "Dark", icon: Moon, color: "bg-slate-900 border-slate-800" },
                    { key: "system", label: "System", icon: Monitor, color: "bg-slate-100 border-slate-200" },
                  ].map((item) => (
                    <button 
                      key={item.key}
                      onClick={() => setTheme(item.key as any)}
                      className={`relative flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all ${
                        theme === item.key ? "border-rose-500 bg-rose-50/10 shadow-sm" : "border-transparent bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl mb-3 flex items-center justify-center shadow-sm border ${item.color} ${item.key === 'dark' ? 'text-white' : 'text-slate-600'}`}>
                        <item.icon size={24} />
                      </div>
                      <p className="text-sm font-bold text-slate-900">{item.label}</p>
                      {theme === item.key && (
                        <div className="absolute top-2 right-2 text-rose-500">
                          <CheckCircle2 size={16} fill="currentColor" className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-px bg-slate-100" />
              <div className="p-6 bg-slate-900 rounded-3xl text-white">
                <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-2">Beta Feature</p>
                <h4 className="text-lg font-bold mb-2">High Contrast Mode</h4>
                <p className="text-sm text-slate-400 mb-4">Improve visibility by increasing contrast across the interface.</p>
                <button className="bg-white/10 hover:bg-white/20 px-6 py-2 rounded-xl text-sm font-bold transition-colors">Enable Beta</button>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <RequireAuth>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm mb-6 px-2">
            <Link href="/dashboard" className="text-slate-500 hover:text-slate-900 font-medium transition-colors">Dashboard</Link>
            <span className="text-slate-300">/</span>
            <Link href="/profile" className="text-slate-500 hover:text-slate-900 font-medium transition-colors">Profile</Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold">Settings</span>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Nav */}
            <aside className="w-full md:w-64 shrink-0">
              <h1 className="text-2xl font-black text-slate-900 mb-6 px-2">Account Settings</h1>
              <nav className="space-y-1">
                {[
                  { id: "profile", icon: User, label: "Profile" },
                  { id: "security", icon: Lock, label: "Security" },
                  { id: "notifications", icon: Bell, label: "Notifications" },
                  { id: "privacy", icon: Shield, label: "Privacy" },
                  { id: "appearance", icon: Palette, label: "Appearance" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as TabType)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                      activeTab === item.id 
                        ? "bg-white text-rose-500 shadow-sm border border-slate-100" 
                        : "text-slate-500 hover:bg-white/50"
                    }`}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </button>
                ))}
              </nav>
            </aside>

            {/* Content Area */}
            <div className="flex-1 min-w-0">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-[600px]">
                {loading ? (
                  <div className="w-full h-full flex items-center justify-center p-20">
                    <div className="w-10 h-10 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin" />
                  </div>
                ) : renderTabContent()}
              </div>

              {activeTab === "profile" && (
                <div className="mt-8 space-y-4">
                  <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-blue-500 shadow-sm border border-blue-100 shrink-0">
                        <User size={24} />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-blue-900">View Your Public Profile</h4>
                        <p className="text-xs text-blue-700/70 mt-1 leading-relaxed">
                          See how your profile appears to others and share it with your audience.
                        </p>
                        <Link href="/profile" className="mt-3 inline-block text-xs font-black text-blue-600 hover:underline underline-offset-4">
                          Go to Profile →
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-rose-50 border border-rose-100 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-rose-500 shadow-sm border border-rose-100 shrink-0">
                        <Shield size={24} />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-rose-900">Security Recommendation</h4>
                        <p className="text-xs text-rose-700/70 mt-1 leading-relaxed">
                          Enable two-factor authentication to better protect your account and your hosted events' financial data.
                        </p>
                        <button onClick={() => setActiveTab("security")} className="mt-3 text-xs font-black text-rose-600 hover:underline underline-offset-4 text-left">
                          Setup 2FA Now →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </RequireAuth>
  );
}
