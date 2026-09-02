import { requireSession } from '@/lib/dal';
import { AccountForm } from '@/components/account-form';

export default async function AccountPage() {
  const user = await requireSession();

  return (
    <main className="mx-auto w-full max-w-[520px] px-6 py-14">
      <h1 className="mb-7 text-2xl font-extrabold tracking-tight">Account</h1>
      <AccountForm name={user.name ?? ''} email={user.email ?? ''} />
    </main>
  );
}