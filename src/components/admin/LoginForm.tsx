"use client";

import { useFormState } from "react-dom";
import { loginAction, type FormState } from "@/lib/actions/auth";
import FormMessage from "@/components/admin/FormMessage";
import SubmitButton from "@/components/admin/SubmitButton";

export default function LoginForm() {
  const [state, formAction] = useFormState<FormState, FormData>(loginAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          maxLength={80}
          className="w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          className="w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Masuk</SubmitButton>
    </form>
  );
}
