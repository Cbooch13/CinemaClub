import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[1180px] px-6 pt-16 pb-20">
      <div className="font-mono text-[11px] uppercase tracking-[.14em] text-accent">404</div>
      <h1 className="mt-2.5 text-[32px] font-extrabold tracking-[-.01em] text-bone">No pick by that id.</h1>
      <Link
        href="/ratings"
        className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[.1em] text-muted transition-colors hover:text-accent"
      >
        &lt;- All ratings
      </Link>
    </main>
  );
}