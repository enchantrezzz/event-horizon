"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signIn, signInWithGoogle, signInWithGoogleRedirect } from "@/lib/firebase";
import { Sparkles, Eye, EyeOff, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back!", {
        description: "You've successfully signed in.",
      });
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to sign in.";
      setError(message);
      toast.error("Sign in failed", {
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      toast.success("Welcome!", {
        description: "You've successfully signed in with Google.",
      });
      router.push("/dashboard");
    } catch (err) {
      // If popup is blocked, try redirect method
      if (err instanceof Error && err.message.includes('popup-blocked')) {
        try {
          await signInWithGoogleRedirect();
          // Redirect will happen, so we don't need to do anything else
        } catch (redirectErr) {
          const message = redirectErr instanceof Error ? redirectErr.message : "Failed to sign in with Google.";
          setError(message);
          toast.error("Google sign in failed", {
            description: message,
          });
        }
      } else {
        const message = err instanceof Error ? err.message : "Failed to sign in with Google.";
        setError(message);
        toast.error("Google sign in failed", {
          description: message,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans text-slate-900">
      {/* LEFT: Image panel */}
      <div className="relative hidden w-1/2 p-8 lg:block">
        <div className="relative h-full w-full overflow-hidden rounded-3xl">
          <Image
            src="/image.png"
            alt="Concert background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute bottom-16 left-12 right-12 text-white">
            <h1 className="mb-4 text-5xl font-bold leading-tight">
              Every great event starts with a spark.
            </h1>
            <p className="text-lg opacity-90">
              Sign in to discover, manage, and host events that move people.
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT: Form panel */}
      <div className="flex w-full flex-col justify-center px-8 lg:w-1/2 lg:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Logo */}
          <div className="mb-10 flex justify-center lg:justify-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-50 text-rose-500">
              <Sparkles className="h-8 w-8" strokeWidth={2.5} />
            </div>
          </div>

          <h2 className="mb-2 text-3xl font-bold">Login to your Account</h2>
          <p className="mb-8 text-slate-500">See what is going on with your business</p>

          {/* Google SSO */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 py-3 font-medium transition hover:bg-slate-50 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span className="text-sm">{loading ? "Signing in..." : "Continue with Google"}</span>
          </button>

          <div className="relative my-8 text-center text-xs uppercase text-slate-400">
            <span className="relative z-10 bg-white px-4">Or sign in with Email</span>
            <div className="absolute top-1/2 w-full border-t border-slate-100" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mail@abc.com"
                required
                className="w-full rounded-xl border border-slate-200 p-3 outline-none ring-rose-500/20 focus:border-rose-400 focus:ring-4"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl border border-slate-200 p-3 pr-10 outline-none ring-rose-500/20 focus:border-rose-400 focus:ring-4"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                <div
                  onClick={() => setRemember(!remember)}
                  className={`flex h-4 w-4 items-center justify-center rounded border-2 transition-colors ${
                    remember ? "border-rose-500 bg-rose-500" : "border-slate-300"
                  }`}
                >
                  {remember && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </div>
                Remember me
              </label>
              <Link href="#" className="font-semibold text-rose-500 hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 py-4 font-bold text-white transition hover:bg-rose-600 active:scale-[0.98] disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                  Signing in…
                </>
              ) : "Login"}
            </button>
          </form>

          <p className="mt-10 text-center text-sm text-slate-500">
            Not Registered Yet?{" "}
            <Link href="/register" className="font-bold text-slate-900 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
