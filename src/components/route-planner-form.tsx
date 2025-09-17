
'use client';

import { useState, useEffect } from 'react';
import * as React from 'react';
import { useForm, type SubmitHandler, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams } from 'next/navigation';
import { getRouteSuggestions } from '@/lib/actions/route-planning';
import type { RoutePlanningOutput } from '@/ai/flows/route-planning-assistance';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowRight, LocateFixed, Sparkles, PlusCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CardDescription } from './ui/card';
import { Textarea } from './ui/textarea';
import { RouteResults } from './route-results';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { reverseGeocode } from '@/lib/actions/reverse-geocode';

const formSchema = z.object({
  source: z.string().min(3, { message: 'Source must be at least 3 characters.' }),
  destinations: z.array(z.object({
    value: z.string().min(3, { message: 'Destination must be at least 3 characters.' }),
  })).min(1, "At least one destination is required."),
  preferences: z.enum(['fastest', 'cheapest', 'balanced', 'green']),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// Mock data for when AI is turned off
const getMockRoutes = (): RoutePlanningOutput => ([
    {
        routeName: "The Classic Commute",
        segments: [
            { transportType: 'Walk', duration: '5 min', cost: 0, details: 'Walk to Main Street Bus Stop' },
            { transportType: 'Bus', duration: '20 min', cost: 25, details: 'Bus 101 towards Downtown' },
            { transportType: 'Walk', duration: '7 min', cost: 0, details: 'Walk to Destination' }
        ],
        totalTime: '32 min',
        totalCost: 25,
        userSentimentSummary: "A reliable and affordable option for daily travel. Can be crowded during peak hours.",
        overallScore: 8
    },
    {
        routeName: "Metro Speeder",
        segments: [
            { transportType: 'Walk', duration: '10 min', cost: 0, details: 'Walk to Central Metro Station' },
            { transportType: 'Metro', duration: '12 min', cost: 40, details: 'Blue Line, 3 stops' },
            { transportType: 'Walk', duration: '5 min', cost: 0, details: 'Walk to Destination' }
        ],
        totalTime: '27 min',
        totalCost: 40,
        userSentimentSummary: "Fast and efficient, avoiding all road traffic. Great for rush hour.",
        overallScore: 9
    }
]);


function RoutePlannerFormComponent() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RoutePlanningOutput | null>(null);
  const [isAiPowered, setIsAiPowered] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      source: '',
      destinations: [{ value: '' }],
      preferences: 'balanced',
      notes: '',
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "destinations"
  });

  useEffect(() => {
    const destination = searchParams.get('destination');
    if (destination) {
      form.setValue('destinations.0.value', destination);
    }
  }, [searchParams, form]);


  const handleUseMyLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
           try {
            toast({
              title: 'Finding your location...',
              description: 'Converting coordinates to a location name.',
            });
            const locationName = await reverseGeocode({ latitude, longitude });
            form.setValue('source', locationName);
            toast({
              title: 'Location Set!',
              description: `Your location has been set to: ${locationName}`,
            });
          } catch (error) {
            console.error("Reverse geocoding error: ", error);
            // Fallback to coordinates if API fails
            form.setValue('source', `My current location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
            toast({
              variant: 'destructive',
              title: 'Could not get location name',
              description: 'Using coordinates instead.',
            });
          } finally {
            setIsLocating(false);
          }
        },
        (error) => {
          console.error("Error getting location: ", error);
          toast({
            variant: 'destructive',
            title: 'Location Error',
            description: 'Could not access your location. Please ensure you have granted permission.',
          });
          setIsLocating(false);
        }
      );
    } else {
      toast({
        variant: 'destructive',
        title: 'Unsupported',
        description: 'Geolocation is not supported by your browser.',
      });
      setIsLocating(false);
    }
  };


  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setLoading(true);
    setResults(null);
    
    const preparedData = {
        ...data,
        destinations: data.destinations.map(d => d.value)
    }

    if (isAiPowered) {
        try {
            const suggestions = await getRouteSuggestions(preparedData);
            setResults(suggestions);
        } catch (error) {
            console.error('Failed to get route suggestions:', error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not fetch route suggestions. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    } else {
        // Use mock data for a superfast experience
        setTimeout(() => {
            setResults(getMockRoutes());
            setLoading(false);
             toast({
                title: 'Routes Loaded Instantly',
                description: 'Using pre-defined routes for speed. Turn on AI for personalized plans.',
            });
        }, 500); // Simulate a short delay
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Plan Your Journey</CardTitle>
              <CardDescription>
                Find the best routes for your travel needs.
              </CardDescription>
            </div>
            <div className="flex items-center space-x-4">
                {isAiPowered && (
                    <Badge variant="outline" className="flex items-center gap-2 border-primary/50 text-primary">
                        <Sparkles className="h-4 w-4" />
                        <span>AI Powered</span>
                    </Badge>
                )}
                 <div className="flex items-center space-x-2">
                    <Switch id="ai-power-switch" checked={isAiPowered} onCheckedChange={setIsAiPowered} />
                    <Label htmlFor="ai-power-switch">AI</Label>
                </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From</FormLabel>
                       <div className="flex gap-2">
                        <FormControl>
                          <Input placeholder="Enter starting location" {...field} />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handleUseMyLocation}
                          aria-label="Use my location"
                          disabled={isLocating}
                        >
                          {isLocating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <div className="space-y-2">
                     {fields.map((field, index) => (
                        <FormField
                            key={field.id}
                            control={form.control}
                            name={`destinations.${index}.value`}
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>To</FormLabel>
                                <div className="flex items-center gap-2">
                                    <FormControl>
                                        <Input placeholder="Enter destination" {...field} />
                                    </FormControl>
                                    {fields.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => remove(index)}
                                        className="text-muted-foreground hover:text-destructive"
                                    >
                                        <XCircle className="h-5 w-5" />
                                    </Button>
                                    )}
                                </div>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    ))}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ value: "" })}
                        className="flex items-center gap-2"
                        >
                        <PlusCircle className="h-4 w-4" />
                        Add Destination
                    </Button>
                 </div>
              </div>

               <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferences & Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'I need a route with wheelchair access' or 'I want a scenic route'"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-3 md:gap-6">
                 <FormField
                  control={form.control}
                  name="preferences"
                  render={({ field }) => (
                    <FormItem className="md:col-span-1">
                      <FormLabel>Route Preference</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a preference" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="balanced">Balanced</SelectItem>
                          <SelectItem value="fastest">Fastest</SelectItem>
                          <SelectItem value="cheapest">Cheapest</SelectItem>
                          <SelectItem value="green">Eco-Friendly</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="md:col-span-2 flex items-end">
                    <Button type="submit" disabled={loading} className="w-full" size="lg">
                    {loading ? (
                        <>
                        <Loader2 className="mr-2 animate-spin" />
                        Searching...
                        </>
                    ) : (
                        <>
                        Find Routes
                        <ArrowRight className="ml-2" />
                        </>
                    )}
                    </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      {loading && (
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-24 text-center">
            <div className="flex flex-col items-center gap-4 text-muted-foreground">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-lg font-medium">
                  {isAiPowered ? "Finding the best routes for you..." : "Loading routes..."}
                </p>
                {isAiPowered && <p className="text-sm">Our AI is analyzing paths, traffic, and your preferences.</p>}
            </div>
        </div>
      )}
      {results && <RouteResults results={results} />}
    </div>
  );
}

export function RoutePlannerForm() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <RoutePlannerFormComponent />
    </React.Suspense>
  );
}
