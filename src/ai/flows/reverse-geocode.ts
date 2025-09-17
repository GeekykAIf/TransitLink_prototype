
'use server';

/**
 * @fileOverview A Genkit flow for converting geographic coordinates into a human-readable address (reverse geocoding).
 *
 * - reverseGeocode - A function that takes latitude and longitude and returns a location name.
 * - ReverseGeocodeInput - The input type for the reverseGeocode function.
 * - ReverseGeocodeOutput - The return type for the reverseGeocode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Define the schema for the reverse geocoding input
const ReverseGeocodeInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type ReverseGeocodeInput = z.infer<typeof ReverseGeocodeInputSchema>;

// Define the schema for the reverse geocoding output
const ReverseGeocodeOutputSchema = z.object({
  locationName: z.string().describe('The human-readable address or place name for the given coordinates, like a street, neighborhood, or city.'),
});
export type ReverseGeocodeOutput = z.infer<typeof ReverseGeocodeOutputSchema>;

// Exported function to perform reverse geocoding
export async function reverseGeocode(input: ReverseGeocodeInput): Promise<ReverseGeocodeOutput> {
  return reverseGeocodeFlow(input);
}

// Define the prompt for the reverse geocoding flow
const reverseGeocodePrompt = ai.definePrompt({
  name: 'reverseGeocodePrompt',
  input: { schema: ReverseGeocodeInputSchema },
  output: { schema: ReverseGeocodeOutputSchema },
  prompt: `You are a reverse geocoding service. Your task is to convert geographic coordinates into the most specific, human-readable address or place name possible. Prioritize providing a neighborhood, street, or landmark over a general city name. For example, if the coordinates are in Ballygunge, return "Ballygunge", not just "Kolkata". Provide a concise name.

Latitude: {{{latitude}}}
Longitude: {{{longitude}}}
`,
});

// Define the Genkit flow for reverse geocoding
const reverseGeocodeFlow = ai.defineFlow(
  {
    name: 'reverseGeocodeFlow',
    inputSchema: ReverseGeocodeInputSchema,
    outputSchema: ReverseGeocodeOutputSchema,
  },
  async (input) => {
    const { output } = await reverseGeocodePrompt(input);
    if (!output) {
      throw new Error('Failed to get a response from the AI for reverse geocoding.');
    }
    return output;
  }
);
