import React from "react";

interface FormInputProps {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  min?: string | number;
}

export function FormInput({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  min,
}: FormInputProps) {
  const inputClass = `w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-colors ${
    error
      ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100 bg-rose-50"
      : "border-slate-200 focus:border-rose-400 focus:ring-rose-100 bg-white"
  }`;

  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        className={inputClass}
      />
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}
