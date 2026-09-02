'use client';

import { useActionState, useState } from 'react';
import { updateDisplayName, signOutAction } from '@/app/account/actions';

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [displayName, setDisplayName] = useState(name);
  const [state, formAction, isPending] = useActionState(updateDisplayName, null);

  return (
    <form action={formAction} className="grid gap-[18px]">
      <label className="grid gap-[7px]">
        <span className="font-mono text-[10px] uppercase tracking-[.12em] text-muted">
          Display name
        </span>
        <input
          name="name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
          className="rounded-[3px] border border-hairline bg-surface px-[13px] py-[11px] text-sm text-bone outline-none focus:border-border"
        />
      </label>

      <label className="grid gap-[7px]">
        <span className="font-mono text-[10px] uppercase tracking-[.12em] text-muted">
          Email
        </span>
        <input
          value={email}
          disabled
          readOnly
          className="cursor-not-allowed rounded-[3px] border border-hairline bg-surface px-[13px] py-[11px] text-sm text-faint"
        />
      </label>

      {state?.error && <p className="text-sm text-accent">{state.error}</p>}

      <div className="mt-1.5 flex gap-2.5">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-[3px] bg-accent px-[18px] py-[11px] text-[11px] font-extrabold uppercase tracking-[.14em] text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {isPending ? 'Saving…' : 'Save'}
        </button>

        <button
          type="submit"
          formAction={signOutAction}
          className="rounded-[3px] border border-hairline bg-transparent px-[18px] py-[11px] text-[11px] font-bold uppercase tracking-[.14em] text-score-mid transition-colors hover:border-hairline-warn hover:text-accent"
        >
          Sign out
        </button>
      </div>
    </form>
  );
}