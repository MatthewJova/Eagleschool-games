"use client";

import { useFormStatus } from "react-dom";

type Props = {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "danger" | "ghost";
  disabled?: boolean;
};

const styles = {
  primary: "bg-brand text-white hover:bg-brand-soft",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "border border-paper-line bg-white text-ink hover:bg-paper-muted",
};

export default function SubmitButton({
  children,
  className = "",
  variant = "primary",
  disabled = false,
}: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {pending ? "Menyimpan..." : children}
    </button>
  );
}
