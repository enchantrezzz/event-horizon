"use client";

/**
 * AUTH CONTEXT
 * This file allows us to share the "Who is logged in?" state across the whole app.
 * Instead of asking Firebase repeatedly, we ask this context once.
 */

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";

// Import the listener from our firebase package
import { onAuthChange, getGoogleRedirectResult } from "@/lib/firebase";

type AuthState = {
  user: User | null; // The logged in user object (or null)
  loading: boolean;  // True while we are waiting for Firebase to check the session
};

const AuthContext = createContext<AuthState | undefined>(undefined);

/**
 * THE PROVIDER
 * This component should wrap the entire application.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for redirect result on mount
    getGoogleRedirectResult().then((result) => {
      if (result?.user) {
        setUser(result.user);
        setLoading(false);
      }
    }).catch((error) => {
      console.error('Redirect sign-in error:', error);
    });

    // Connect to the Firebase engine's listener
    const unsubscribe = onAuthChange((nextUser) => {
      setUser(nextUser); // Update the state
      setLoading(false); // Stop showing the loading spinner
    });

    return () => unsubscribe(); // Clean up the listener when the app closes
  }, []);

  // Memoize values for performance
  const value = useMemo(() => ({ user, loading }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * THE HOOK
 * Use this in any component to get the current user.
 * Example: const { user } = useAuth();
 */
export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
