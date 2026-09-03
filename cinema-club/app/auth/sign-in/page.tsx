'use client';

import { useActionState } from 'react';
import { signInWithEmail } from './actions';

export default function SignInForm() {
  const [state, formAction, isPending] = useActionState(signInWithEmail, null);

  return (
    <form 
      action={formAction}
      className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-24"
    >
      <div className="w-full max-w-sm text-center">
        <h1 className="font-sans text-2xl font-extrabold uppercase tracking-[.08em] text-bone">
          Sign In
        </h1>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[.14em] text-muted">
          Cinema Club
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-1.5">
        <label
          htmlFor="email"
          className="font-mono text-[10px] uppercase tracking-[.12em] text-muted"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="you@cinemaclub.tv"
          className="rounded-[3px] border border-hairline bg-surface px-3.5 py-2.5 font-sans text-sm text-bone placeholder:text-faint outline-none focus:border-accent"
        />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-1.5">
        <label
          htmlFor="password"
          className="font-mono text-[10px] uppercase tracking-[.12em] text-muted"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          placeholder="********"
          className="rounded-[3px] border border-hairline bg-surface px-3.5 py-2.5 font-sans text-sm text-bone placeholder:text-faint outline-none focus:border-accent"
        />
      </div>

      {state?.error && (
        <div className="w-full max-w-sm rounded-[3px] border border-hairline-warn bg-surface px-3.5 py-2.5 font-mono text-xs text-accent">
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full max-w-sm rounded-[3px] bg-accent px-6 py-3 font-sans text-sm font-extrabold uppercase 
        tracking-[.14em] text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPending ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  );
}