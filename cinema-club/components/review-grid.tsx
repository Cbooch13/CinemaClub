import { formatScore, getDateString, scoreClass } from '@/lib/format';

type Rating = {
  id: string;
  name: string;
  score: string | null;
  review: string | null;
  updatedAt: Date | null;
};


//Review grid component to display reviews for a pick
export default function ReviewGrid({ ratings }: { ratings: Rating[] }) {
  return (
    <ul className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-px border border-surface-raised bg-surface-raised">
      {ratings.map((rating) => (
        <ReviewCard key={rating.id} rating={rating} />
      ))}
    </ul>
  );
}

function ReviewCard({ rating }: { rating: Rating }) {
  const hasRated = rating.score !== null;
  const score = hasRated ? Number(rating.score) : null;
  const review = rating.review ? rating.review : "Someone didn't leave a review smh."

  return (
    <li className="flex flex-col gap-3 bg-surface p-5">
      <div className="flex items-baseline justify-between gap-2.5">
        <div className="text-[13px] font-bold uppercase tracking-[.1em] text-bone">
          {rating.name}
        </div>
        <div className={`font-mono text-[19px] font-bold ${score === null ? 'text-faint' : scoreClass(score)}`}>
          {score === null ? '—' : formatScore(score)}
        </div>
      </div>

      <p className={`flex-1 whitespace-pre-line text-[13px] leading-[1.6] text-pretty ${hasRated ? 'text-bone-dim' : 'text-faint'}`}>
        {review}
      </p>
      {rating.updatedAt && (
        <span className="font-mono text-[10px] uppercase tracking-[.12em] text-faint">
          Updated {getDateString(rating.updatedAt)}
        </span>
      )}
    </li>
  );
}