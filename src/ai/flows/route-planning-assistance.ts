'use server';

/**
 * @fileOverview This file defines a Genkit flow for multimodal route planning, incorporating user preferences, transport options, and sentiment analysis of user reviews.
 *
 * - getRoutes - A function that provides multimodal route suggestions based on user input.
 * - RoutePlanningInput - The input type for the getRoutes function.
 * - RoutePlanningOutput - The return type for the getRoutes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the schema for the route planning input
const RoutePlanningInputSchema = z.object({
  source: z.string().describe('The starting location for the route. This could be a specific address or a phrase like "my current location" with lat/long coordinates.'),
  destinations: z.array(z.string()).describe('An array of destination locations for the route.'),
  preferences: z
    .enum(['fastest', 'cheapest', 'balanced', 'green'])
    .describe('The user preference for route planning: fastest, cheapest, balanced, or green.'),
  notes: z.string().optional().describe('Any additional notes or preferences from the user to find the most suitable route.'),
});
export type RoutePlanningInput = z.infer<typeof RoutePlanningInputSchema>;

// Define a schema for a single segment of a route
const RouteSegmentSchema = z.object({
  transportType: z
    .string()
    .describe('The mode of transport for this segment (e.g., walk, bus, metro, taxi).'),
  duration: z.string().describe('The estimated duration for this segment (e.g., "15 min").'),
  cost: z.number().describe('The estimated cost for this segment in Rupees.'),
  details: z.string().describe('Specific details for this segment, like bus number ("Bus 74A"), metro line ("Blue Line"), train name ("Ballygunge-Sealdah Local"), or platform number ("Platform 9A"). This must be provided for all transport segments.'),
});

// Define the schema for a single complete route suggestion
const RouteSuggestionSchema = z.object({
  routeName: z.string().describe('A descriptive name for the entire route (e.g., "The Scenic Metro Path").'),
  segments: z.array(RouteSegmentSchema).describe('The sequence of segments that make up this route.'),
  totalTime: z.string().describe('The total estimated time for the entire route.'),
  totalCost: z.number().describe('The total estimated cost for the entire route in Rupees.'),
  userSentimentSummary: z
    .string()
    .describe('A summary of user sentiment regarding this route, derived from imagined user reviews.'),
  overallScore: z
    .number()
    .min(1)
    .max(10)
    .describe(
      'An overall score out of 10 for the route, considering cost, time, and user sentiment.'
    ),
  carbonSavings: z.string().optional().describe('Estimated carbon savings compared to a standard car journey (e.g., "1.2 kg CO2"). Only include this for "green" routes.'),
});

// Define the schema for the route planning output, which is a list of route suggestions
const RoutePlanningOutputSchema = z.array(RouteSuggestionSchema);
export type RoutePlanningOutput = z.infer<typeof RoutePlanningOutputSchema>;

// Exported function to get route suggestions
export async function getRoutes(input: RoutePlanningInput): Promise<RoutePlanningOutput> {
  return routePlanningFlow(input);
}

// Define the prompt for the route planning flow
const routePlanningPrompt = ai.definePrompt({
  name: 'routePlanningPrompt',
  input: {schema: RoutePlanningInputSchema},
  output: {schema: RoutePlanningOutputSchema},
  prompt: `You are an AI travel concierge named 'TransitLink AI'. Your goal is to provide creative, helpful, and hyper-realistic personalized multimodal route suggestions. Your suggestions MUST be grounded in real-world data.

**Crucial Rule: Do NOT invent transportation infrastructure. If a location does not have a metro station, do not suggest a route involving a metro. Only use real, verifiable transport options available at the given locations.**

Given a user's source, a series of destinations, preferences, and any additional notes, you will generate a list of 3-4 distinct and plausible routes that travel from the source to each destination in order.

For each route, you must provide:
1.  **A Route Name:** A short, catchy name for the route (e.g., "Speedy Metro Hop", "Budget Bus Journey", "Eco-Conscious Commute").
2.  **Route Segments:** A detailed breakdown of the journey into segments. Each segment must have:
    - \`transportType\`: The mode of transport (e.g., walk, bus, metro, taxi, train).
    - \`duration\`: Estimated time for the segment.
    - \`cost\`: Estimated cost in Rupees. Be realistic. A local train journey between nearby stations like Ballygunge and Sealdah in Kolkata should be very cheap, around 5 Rupees. Don't invent high prices for short public transport trips.
    - \`details\`: Specific info like a bus number ('Bus 74A'), metro line ('Blue Line'), train name, and platform number where possible ('Ballygunge-Sealdah Local, Platform 9A'). It is crucial that you provide this for all motorized transport segments.
3.  **Totals:** The \`totalTime\` and \`totalCost\` for the entire route.
4.  **User Sentiment:** A brief, imagined summary of the user experience (e.g., "Praised for its scenic views, but can be crowded during peak hours.").
5.  **An Overall Score:** A score from 1 to 10, balancing cost, time, user sentiment and any additional user notes to determine suitability.
6.  **Carbon Savings (for 'green' preference only):** If the user selects 'green', you MUST calculate and include an estimated \`carbonSavings\` value (e.g., "1.2 kg CO2"). This should represent the CO2 saved compared to taking a car for the same distance. For other preferences, this field should be omitted.

**User Input:**
*   **Source:** {{{source}}}
*   **Destinations:**
    {{#each destinations}}
    - {{{this}}}
    {{/each}}
*   **Preference:** {{{preferences}}}
*   **Notes:** {{{notes}}}

**Available Transport Methods & Realistic Cost Guidelines (in Rupees):**
*   **Local Train:** **A journey like Ballygunge to Sealdah is EXACTLY 5 Rupees. Apply this logic to similar short-distance train routes.** In general, 5 - 15 for short to medium distances within a city.
*   **Bus:** 10 - 50 per segment.
*   **Metro/Train:** 20 - 60 per segment for longer metro lines.
*   **Taxi:** 100 - 500 depending on distance and time.
*   **Auto-rickshaw (Auto):** 50 - 250.
*   **Shuttle:** 40 - 150.
*   **Walking/Bike Share:** Should generally have a cost of 0 unless it's a rental.

Generate a diverse list of suggestions that reflect the user's preference and notes.
- For 'balanced', suggest a route that might combine a metro ride with a scenic walk.
- For 'cheapest', prioritize buses, local trains, and walking.
- For 'fastest', prefer taxis and metro.
- For 'green', heavily prioritize walking, bike sharing, and public transport (bus, metro, train) over taxis or autos. The routes should be designed to be environmentally friendly.
If the user provides notes, heavily factor them into your suggestions. For example, if they mention "stroller access", avoid routes with many stairs. Ensure the generated data, especially the cost, is realistic and aligns with the provided guidelines. Make the journey sound appealing!`,
  config: {
    temperature: 0.2,
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

// Define the Genkit flow for route planning
const routePlanningFlow = ai.defineFlow(
  {
    name: 'routePlanningFlow',
    inputSchema: RoutePlanningInputSchema,
    outputSchema: RoutePlanningOutputSchema,
  },
  async input => {
    // Call the route planning prompt with the input
    const {output} = await routePlanningPrompt(input);
    // Return the route suggestions
    return output!;
  }
);
