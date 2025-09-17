
'use server';

import { reverseGeocode as reverseGeocodeFlow, type ReverseGeocodeInput } from '@/ai/flows/reverse-geocode';

export async function reverseGeocode(input: ReverseGeocodeInput): Promise<string> {
  try {
    const result = await reverseGeocodeFlow(input);
    return result.locationName;
  } catch (error) {
    console.error('Error in reverseGeocode server action:', error);
    throw new Error('Failed to fetch location name from AI.');
  }
}
