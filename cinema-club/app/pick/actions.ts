'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { submitMyPick, setWatchDate } from '@/lib/dal';
import { getMovie } from '@/lib/tmdb';

// Creates a new pick in the database based on the provided form data
export async function createPick(formData: FormData) {
  const tmdbId = Number(formData.get('tmdbId'));
  if (!Number.isInteger(tmdbId)) redirect('/pick?error=invalid');

  // Re-fetch from TMDB — never trust title/director/etc. from the form
  const movie = await getMovie(tmdbId);
  if (!movie) redirect('/pick?error=invalid');

  //Get the watch date from the form, if provided and submit the pick to the database
  const heldOn = String(formData.get('heldOn'));
  const id = await submitMyPick(movie, heldOn.length > 0 ? heldOn : null);

  revalidatePath('/');
  redirect('/');
}

// Updates the watch date for a specific pick in the database
export async function updateWatchDate(formData: FormData) {
  const pickId = String(formData.get('pickId') ?? '');

  const heldOn = String(formData.get('heldOn'));
  const ok = await setWatchDate(pickId, heldOn.length > 0 ? heldOn : null);

  revalidatePath('/');
  revalidatePath(`/ratings/${pickId}`);
  redirect('/pick?saved=date');
}