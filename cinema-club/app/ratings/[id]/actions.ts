'use server'

import { revalidatePath } from 'next/cache';
import { submitMyRating } from '@/lib/dal';

export async function submitRating(_prevState: unknown, formData: FormData) {
    const pickId = String(formData.get('pickId') ?? '');
    const score =  String(formData.get('score') ?? '').trim();
    const review = String(formData.get('review') ?? '').trim();

    // An empty id would reach Postgres as an invalid UUID and crash the request
    if (!pickId) return {
        error: 'Invalid pick ID',
    };

    // Validate score is a number between 0 and 10
    const scoreNum = Number(score);
    if (score === ''|| !Number.isFinite(scoreNum) || scoreNum < 0 || scoreNum > 10) {
        return {
            error: 'Score must be a number between 0 and 10',
        };
    }

    // Validate review length
    if (review.length > 2000) {
        return {
            error: 'Review must be 2000 characters or less',
        };
    }

    // Submit the rating to the database and check if the pick exists
    const response = await submitMyRating(pickId, scoreNum.toFixed(2), review || null);
    if (!response) {
        return {
            error: 'Pick not found',
        };
    }
    
    // Revalidate the ratings pages for the specific pick
    revalidatePath('/');
    revalidatePath(`/ratings`);
    revalidatePath(`/ratings/${pickId}`);
    return {
        success: true,
    };


}
