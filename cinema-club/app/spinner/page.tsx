import { getMembers } from '@/lib/dal';
import Wheel from '@/components/spinner';

export const dynamic = 'force-dynamic';

export default async function SpinnerPage() {
  const members = await getMembers();

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-[32px] font-extrabold leading-none tracking-[-.02em] text-bone">
          The Spinner
        </h1>
        <p className="mt-2.5 text-[13px] text-muted">
          Decides who&apos;s up.
        </p>
      </div>

      <Wheel members={members.map((m) => ({ id: m.id, name: m.name }))} />
    </main>
  );
}