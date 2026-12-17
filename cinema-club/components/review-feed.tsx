import type { ReviewSnippet } from '@/lib/dal-types';

export default function ReviewFeed({ reviews }: { reviews: ReviewSnippet[] }) {
  return (
    <div>
      <div className="mb-5 border-b border-hairline pb-2.5">
        <h2 className="text-[15px] font-extrabold uppercase tracking-[.18em] text-bone">From the Reviews</h2>
      </div>

      {reviews.length === 0 ? (
        <p className="text-[13px] text-faint">No reviews written yet.</p>
      ) : (
        <ul>
          {reviews.map((review, i) => (
            <li key={i} className="border-b border-hairline-soft py-4 last:border-b-0">
              <p className="text-pretty text-[15px] italic leading-[1.55] text-bone-dim">
                &ldquo;{review.review}&rdquo;
              </p>
              <div className="mt-[9px] font-mono text-[10px] uppercase tracking-[.1em] text-muted">
                {review.ratedBy} | {review.title} | {Number(review.score).toFixed(1)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}