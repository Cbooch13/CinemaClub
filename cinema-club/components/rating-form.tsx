'use client';

import {useActionState, useState} from 'react';
import { submitRating } from '@/app/ratings/[id]/actions';

const LABEL = 'font-mono text-[10px] uppercase tracking-[.12em] text-muted';
const INPUT = 'rounded-[3px] border border-border bg-surface px-3.5 py-3 text-[14px] text-bone';

//Form for submitting a rating and review for a specific pick
export default function RatingForm({pickId, initialScore, initialReview}:
     {pickId: string, initialScore: string | null, initialReview: string | null}) {

    const [score, setScore] = useState(initialScore ?? '');
    const [review, setReview] = useState(initialReview ?? '');
    const [state, formAction, isPending] = useActionState(submitRating, null);
    const hasRated = initialScore !== null;

    return (
    <form action={formAction} className="mt-12 grid max-w-[640px] gap-[18px]">
      <input type="hidden" name="pickId" value={pickId} />

      <label className="grid w-[140px] gap-1.5">
        <span className={LABEL}>Your score</span>
        <input
          name="score" type="number" inputMode="decimal"
          min={0} max={10} step={0.01} required
          value={score} onChange={(e) => setScore(e.target.value)}
          className={`${INPUT} font-mono`}
        />
      </label>

      <label className="grid gap-1.5">
        <span className={LABEL}>Review — optional</span>
        <textarea
          name="review" rows={4} maxLength={2000}
          value={review} onChange={(e) => setReview(e.target.value)}
          className={`${INPUT} resize-y`}
        />
      </label>

      {state?.error && <p className="text-sm text-accent">{state.error}</p>}
      {state?.success && !isPending && <p className="text-sm text-score-mid">Saved.</p>}

      <button
        disabled={isPending}
        className="justify-self-start rounded-[3px] bg-accent px-[18px] py-3 text-[11px] font-extrabold uppercase tracking-[.16em] text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {isPending ? 'Saving…' : hasRated ? 'Update rating' : 'Submit rating'}
      </button>
    </form>
  );
}