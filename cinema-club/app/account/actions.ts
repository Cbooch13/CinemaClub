'use server';

import { auth } from '@/lib/auth/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function updateDisplayName(
  _prevState: { error?: string; name?: string} | null,
  formData: FormData
) {
  const name = (formData.get('name') as string)?.trim();

  if (!name) {
    return { error: 'Display name cannot be empty.' };
  }

  const { error } = await auth.updateUser({ name });

  if (error) {
    return { error: error.message || 'Failed to update. Try again.' };
  }

  revalidatePath('/account');
  return { name };
}

export async function signOutAction() {
  await auth.signOut();
  redirect('/auth/sign-in');
}