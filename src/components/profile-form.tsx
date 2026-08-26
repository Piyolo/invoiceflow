"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  type ProfileState,
} from "@/app/actions/profile";

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-emerald-500 disabled:opacity-60";

export function ProfileForm({
  name,
  businessName,
  email,
}: {
  name: string;
  businessName: string | null;
  email: string;
}) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(
    updateProfileAction,
    {}
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm text-slate-300">
            Your name
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={name}
            className={inputClass}
            placeholder="Ada Lovelace"
          />
        </div>
        <div>
          <label
            htmlFor="businessName"
            className="mb-1 block text-sm text-slate-300"
          >
            Business name
          </label>
          <input
            id="businessName"
            name="businessName"
            defaultValue={businessName ?? ""}
            className={inputClass}
            placeholder="Lovelace Design Co."
          />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-slate-300">
          Email
        </label>
        <input id="email" value={email} disabled className={inputClass} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
        {state.success && (
          <span className="fade-up text-sm text-emerald-300">
            {state.success}
          </span>
        )}
        {state.error && (
          <span className="text-sm text-red-300">{state.error}</span>
        )}
      </div>
      <p className="text-xs text-slate-500">
        Your business name appears on invoices as the sender.
      </p>
    </form>
  );
}
