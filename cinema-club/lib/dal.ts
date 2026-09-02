import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { desc } from 'drizzle-orm';
import { auth } from '@/lib/auth/server';
import { db } from '@/lib/db/client';
import { pick } from '@/lib/db/schema';


export const getCurrentUser = cache(async () => {
  const { data } = await auth.getSession();
  return data?.user ?? null;
});

export const requireSession = cache(async () => {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/sign-in');
  return user;
});

// Gets picks from database
export async function getPicks() {
  const user = await getCurrentUser();
  if (!user) { 
    return [];
  }
  return db.select().from(pick).orderBy(desc(pick.roundNumber));
}