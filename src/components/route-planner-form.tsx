
'use client';

import { useState, useEffect } from 'react';
import * as React from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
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
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, ArrowRight, LocateFixed, MoreHorizontal, Sparkles } from 'lucide-react';
import { TransportIcon } from './transport-icon';
import { Badge } from './ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { CardDescription } from './ui/card';
import { Textarea } from './ui/textarea';

const formSchema = z.object({
  source: z.string().min(3, { message: 'Source must be at least 3 characters.' }),
  destination: z.string().min(3, { message: 'Destination must be at least 3 characters.' }),
  preferences: z.enum(['fastest', 'cheapest', 'balanced']),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function RoutePlannerFormComponent() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RoutePlanningOutput | null>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      source: '',
      destination: '',
      preferences: 'balanced',
      notes: '',
    },
  });

  useEffect(() => {
    const destination = searchParams.get('destination');
    if (destination) {
      form.setValue('destination', destination);
    }
  }, [searchParams, form]);


  const handleUseMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          form.setValue('source', `My current location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
          toast({
            title: 'Location Set',
            description: 'Your current location has been set as the source.',
          });
        },
        (error) => {
          console.error("Error getting location: ", error);
          toast({
            variant: 'destructive',
            title: 'Location Error',
            description: 'Could not access your location. Please ensure you have granted permission.',
          });
        }
      );
    } else {
      toast({
        variant: 'destructive',
        title: 'Unsupported',
        description: 'Geolocation is not supported by your browser.',
      });
    }
  };


  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setLoading(true);
    setResults(null);
    try {
      const suggestions = await getRouteSuggestions(data);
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
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Plan Your Journey</CardTitle>
              <CardDescription>
                Let our AI find the best routes for your travel needs.
              </CardDescription>
            </div>
            <Badge variant="outline" className="flex items-center gap-2 border-primary/50 text-primary">
              <Sparkles className="h-4 w-4" />
              <span>AI Powered</span>
            </Badge>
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
                        >
                          <LocateFixed />
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>To</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter destination" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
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
                    <FormItem>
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
                <p className="text-lg font-medium">Finding the best routes for you...</p>
                <p className="text-sm">Our AI is analyzing paths, traffic, and your preferences.</p>
            </div>
        </div>
      )}
      {results && (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold tracking-tight">Suggested Routes</h2>
          {results.length > 0 ? (
            <div className="grid gap-6 lg:grid-cols-2">
                {results.map((route, index) => (
                <Card key={index} className="flex flex-col">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle>{route.routeName}</CardTitle>
                                <CardDescription>{route.userSentimentSummary}</CardDescription>
                            </div>
                             <Badge variant={route.overallScore > 7 ? 'default' : route.overallScore > 4 ? 'secondary' : 'destructive'} className="text-base">
                                {route.overallScore}/10
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 flex-1">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground rounded-lg bg-muted p-4">
                            {route.segments.map((segment, i) => (
                                <React.Fragment key={i}>
                                    <div className="flex flex-col items-center gap-1.5 text-center w-20">
                                        <TransportIcon transportType={segment.transportType} className="h-7 w-7 text-primary" />
                                        <span className="text-xs font-semibold uppercase">{segment.transportType}</span>
                                        <span className="text-xs">{segment.duration}</span>
                                    </div>
                                    {i < route.segments.length - 1 && <MoreHorizontal className="h-5 w-5 text-muted-foreground/50" />}
                                </React.Fragment>
                            ))}
                        </div>

                        <Separator />

                        <div className="space-y-3">
                            {route.segments.map((segment, i) => (
                            <div key={i} className="flex items-center gap-4 text-sm">
                                <TransportIcon transportType={segment.transportType} className="h-5 w-5 text-muted-foreground" />
                                <div className="flex-1">
                                    <p className="font-semibold">{segment.details}</p>
                                </div>
                                <p className="text-muted-foreground whitespace-nowrap">
                                     {segment.cost.toFixed(2)} &#8377;
                                </p>
                            </div>
                            ))}
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between font-semibold">
                            <div className="text-center">
                                <p className="text-muted-foreground text-xs">Total Time</p>
                                <p className="text-lg">{route.totalTime}</p>
                            </div>
                            <div className="text-center">
                                <p className="text-muted-foreground text-xs">Total Cost</p>
                                <p className="text-lg">{route.totalCost.toFixed(2)} &#8377;</p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" size="lg">Book Now</Button>
                    </CardFooter>
                </Card>
                ))}
            </div>
          ) : (
             <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-24 text-center">
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                    <h3 className="text-xl font-semibold">No Routes Found</h3>
                    <p className="max-w-sm">We couldn't find any routes based on your criteria. Please try different locations or adjust your preferences.</p>
                </div>
            </div>
          )}
        </div>
      )}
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
