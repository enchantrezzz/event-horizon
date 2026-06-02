const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLORS = ["", "bg-rose-400", "bg-orange-400", "bg-yellow-400", "bg-emerald-400"];

export function PasswordStrengthBar({ password }: { password: string }) {
  const getStrength = (pw: string) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const strength = getStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? STRENGTH_COLORS[strength] : "bg-slate-200"}`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${strength >= 3 ? "text-emerald-500" : strength === 2 ? "text-amber-500" : "text-rose-500"}`}>
        {STRENGTH_LABELS[strength]}
      </p>
    </div>
  );
}
