"use client";

/**
 * REQUIRE AUTH
 * A "Gatekeeper" component. Wrap any page with this to force a login.
 * If the user isn't logged in, it sends them back to the login page.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Wait until we are done checking for a user
    if (loading) return;
    
    // If no user exists, kick them to the login page
    if (!user) router.replace("/login");
  }, [loading, user, router]);

  // Show a loading state while we wait for Firebase
  if (loading) {
    return (
      <div className="min-h-[60vh] w-full flex items-center justify-center text-sm text-slate-500">
        <div className="flex flex-col items-center gap-2">
           <span className="w-5 h-5 border-2 border-slate-300 border-t-slate-800 rounded-full animate-spin" />
           Checking authorization…
        </div>
      </div>
    );
  }

  // Hide the page content while we are redirecting
  if (!user) return null;

  // Render the actual page content (children) if they are authorized
  return <>{children}</>;
}
