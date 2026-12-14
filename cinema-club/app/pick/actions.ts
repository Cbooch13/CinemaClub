'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { submitMyPick, setWatchDate } from '@/lib/dal';
import { getMovie } from '@/lib/tmdb';

// Creates a new pick in the database based on the provided form data
export async function createPick(formData: FormData) {
  // Number(null) is 0, so a missing id must be rejected explicitly
  const tmdbId = Number(formData.get('tmdbId'));
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) redirect('/pick?error=invalid');

  // Re-fetch from TMDB — never trust title/director/etc. from the form
  const movie = await getMovie(tmdbId);
  if (!movie) redirect('/pick?error=invalid');

  //Get the watch date from the form, if provided and submit the pick to the database
  const heldOnStr = formData.get('heldOn');
  const id = await submitMyPick(movie, heldOnStr ? String(heldOnStr) : null);

  revalidatePath('/');
  redirect('/');
}

// Updates the watch date for a specific pick in the database
export async function updateWatchDate(formData: FormData) {
  const pickId = String(formData.get('pickId') ?? '');

  const heldOnStr = formData.get('heldOn');
  const ok = await setWatchDate(pickId, heldOnStr ? String(heldOnStr) : null);

  revalidatePath('/');
  revalidatePath(`/ratings/${pickId}`);
  redirect('/pick?saved=date');
}