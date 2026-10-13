"use client";

import { useFormState } from "react-dom";
import { useEffect, useRef } from "react";
import { changePasswordAction, type FormState } from "@/lib/actions/auth";
import FormMessage from "@/components/admin/FormMessage";
import SubmitButton from "@/components/admin/SubmitButton";

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-brand";

export default function ChangePasswordForm() {
  const [state, formAction] = useFormState<FormState, FormData>(changePasswordAction, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="max-w-sm space-y-4">
      <div>
        <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-semibold">
          Password lama
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="newPassword" className="mb-1.5 block text-sm font-semibold">
          Password baru
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={200}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-ink-faint">Minimal 8 karakter.</p>
      </div>
      <div>
        <label htmlFor="confirmNewPassword" className="mb-1.5 block text-sm font-semibold">
          Ulangi password baru
        </label>
        <input
          id="confirmNewPassword"
          name="confirmNewPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={200}
          className={inputClass}
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton>Ubah password</SubmitButton>
    </form>
  );
}
