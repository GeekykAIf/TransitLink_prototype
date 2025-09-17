'use server';

import {
  getRoutes,
  type RoutePlanningInput,
  type RoutePlanningOutput,
} from '@/ai/flows/route-planning-assistance';

// This is a type assertion to fit the new schema that expects an array for destinations
type ClientRoutePlanningInput = Omit<RoutePlanningInput, 'destinations'> & {
  destinations: string[];
};


export async function getRouteSuggestions(
  input: ClientRoutePlanningInput
): Promise<RoutePlanningOutput> {
  try {
    const routes = await getRoutes(input);
    return routes;
  } catch (error) {
    console.error('Error in getRouteSuggestions server action:', error);
    // In a real app, you might want to throw a more specific error
    // or return a structured error object.
    throw new Error('Failed to fetch route suggestions from AI.');
  }
}
