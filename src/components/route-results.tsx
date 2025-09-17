
'use client';

import * as React from 'react';
import type { RoutePlanningOutput, RouteSuggestion } from '@/ai/flows/route-planning-assistance';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Badge } from './ui/badge';
import { TransportIcon } from './transport-icon';
import { Leaf, Clock, Wallet } from 'lucide-react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { useBooking } from '@/context/booking-context';
import { useToast } from '@/hooks/use-toast';

interface RouteResultsProps {
    results: RoutePlanningOutput;
}

export function RouteResults({ results }: RouteResultsProps) {
    const { addBooking } = useBooking();
    const { toast } = useToast();

    const handleBookNow = (route: RouteSuggestion) => {
        addBooking(route);
        toast({
            title: 'Booking Successful!',
            description: `Route "${route.routeName}" has been added to your bookings.`,
        });
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Suggested Routes</h2>
            {results.length > 0 ? (
                <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                    {results.map((route, index) => (
                        <Card key={index} className="flex flex-col">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle>{route.routeName}</CardTitle>
                                        <CardDescription>{route.userSentimentSummary}</CardDescription>
                                    </div>
                                    <Badge variant={route.overallScore > 7 ? 'default' : route.overallScore > 4 ? 'secondary' : 'destructive'} className="text-base flex-shrink-0">
                                        {route.overallScore}/10
                                    </Badge>
                                </div>
                                {route.carbonSavings && (
                                    <Badge variant="secondary" className="flex items-center gap-2 w-fit text-green-600 border-green-200 mt-2">
                                        <Leaf className="h-4 w-4" />
                                        <span>Carbon Savings: {route.carbonSavings}</span>
                                    </Badge>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-4 flex-1">
                                <div className="space-y-4">
                                    {route.segments.map((segment, i) => (
                                       <div key={i} className="relative flex gap-4">
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-muted border">
                                                    <TransportIcon transportType={segment.transportType} className="h-6 w-6 text-primary" />
                                                </div>
                                                {i < route.segments.length - 1 && (
                                                <div className="flex-1 w-px bg-border my-2" />
                                                )}
                                            </div>
                                            <div className="flex-1 pb-4">
                                                <p className="font-semibold">{segment.details}</p>
                                                <p className="text-sm text-muted-foreground">{segment.transportType} &middot; {segment.duration}</p>
                                                <p className="text-sm font-medium">{segment.cost > 0 ? `${segment.cost.toFixed(2)} Rupees` : 'Free'}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <Separator />

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                     <div className="flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-muted-foreground" />
                                        <div>
                                            <p className="text-muted-foreground">Total Time</p>
                                            <p className="font-semibold">{route.totalTime}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Wallet className="h-5 w-5 text-muted-foreground" />
                                        <div>
                                            <p className="text-muted-foreground">Total Cost</p>
                                            <p className="font-semibold">{route.totalCost.toFixed(2)} Rupees</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full" size="lg" onClick={() => handleBookNow(route)}>Book Now</Button>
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
    );
}
