"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { updateProfile } from "firebase/auth";
import { createUserProfile, signUp } from "@/lib/firebase";
import { FormInput } from "@/components/FormInput";
import { PasswordStrengthBar } from "@/components/PasswordStrengthBar";
import { SocialButtons } from "@/components/SocialButtons";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: "", surname: "", email: "", phone: "", password: "", age: "", sex: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.firstName) e.firstName = "Required";
    if (!form.surname) e.surname = "Required";
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.password || form.password.length < 8) e.password = "Min 8 characters";
    if (!agreed) e.agreed = "You must agree to the terms";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validate();
    if (Object.keys(errs).length) { 
      setErrors(errs);
      toast.error("Please fix the errors", {
        description: "Some required fields are missing or invalid.",
      });
      return; 
    }
    setErrors({});
    setLoading(true);
    try {
      const cred = await signUp(form.email, form.password);
      const displayName = `${form.firstName} ${form.surname}`.trim();
      if (displayName) {
        await updateProfile(cred.user, { displayName }).catch(() => {
          // Non-fatal if profile update fails.
        });
      }
      const ageNumRaw = form.age ? Number(form.age) : null;
      const age = Number.isFinite(ageNumRaw) ? Math.max(0, ageNumRaw as number) : null;

      await createUserProfile(cred.user.uid, {
        uid: cred.user.uid,
        email: cred.user.email ?? form.email,
        displayName: cred.user.displayName ?? (displayName || null),
        photoURL: cred.user.photoURL ?? null,
        firstName: form.firstName || undefined,
        surname: form.surname || undefined,
        phone: form.phone || undefined,
        age,
      });

      toast.success("Account created!", {
        description: `Welcome to Event Horizon, ${form.firstName}!`,
      });
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to create account.";
      setSubmitError(message);
      toast.error("Registration failed", {
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-10 px-4">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center text-white font-black text-xl">E</div>
        </div>

        <h1 className="text-2xl font-black text-slate-900 text-center mb-1">Create account</h1>
        <p className="text-center text-slate-500 text-sm mb-8">Join Event Horizon today</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {submitError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {submitError}
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="First name"
              placeholder="Jane"
              value={form.firstName}
              onChange={set("firstName")}
              error={errors.firstName}
            />
            <FormInput
              label="Surname"
              placeholder="Doe"
              value={form.surname}
              onChange={set("surname")}
              error={errors.surname}
            />
          </div>

          <FormInput
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set("email")}
            error={errors.email}
          />

          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Phone"
              type="tel"
              placeholder="+27 …"
              value={form.phone}
              onChange={set("phone")}
            />
            <FormInput
              label="Age"
              type="number"
              placeholder="18"
              min="13"
              value={form.age}
              onChange={set("age")}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={set("password")}
                placeholder="Min 8 characters"
                className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-colors ${
                  errors.password
                    ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100 bg-rose-50"
                    : "border-slate-200 focus:border-rose-400 focus:ring-rose-100 bg-white"
                }`}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password}</p>}
            <PasswordStrengthBar password={form.password} />
          </div>

          {/* Terms */}
          <label className="flex items-start gap-2.5 cursor-pointer">
            <div
              onClick={() => setAgreed(!agreed)}
              className={`mt-0.5 w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${agreed ? "bg-rose-500 border-rose-500" : "border-slate-300"}`}
            >
              {agreed && (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="text-xs text-slate-600">
              I agree to the{" "}
              <Link href="#" className="text-rose-500 hover:underline font-medium">Terms of Service</Link>{" "}
              and{" "}
              <Link href="#" className="text-rose-500 hover:underline font-medium">Privacy Policy</Link>
            </span>
          </label>
          {errors.agreed && <p className="text-xs text-rose-500 -mt-2">{errors.agreed}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 disabled:opacity-70 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account…</>
            ) : "Create Account"}
          </button>
        </form>

        <SocialButtons />

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-rose-500 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
