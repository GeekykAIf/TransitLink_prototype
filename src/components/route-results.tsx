
import * as React from 'react';
import type { RoutePlanningOutput } from '@/ai/flows/route-planning-assistance';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Badge } from './ui/badge';
import { TransportIcon } from './transport-icon';
import { MoreHorizontal, Leaf } from 'lucide-react';
import { Separator } from './ui/separator';
import { Button } from './ui/button';

interface RouteResultsProps {
    results: RoutePlanningOutput;
}

export function RouteResults({ results }: RouteResultsProps) {
    return (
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
                                {route.carbonSavings && (
                                    <Badge variant="secondary" className="flex items-center gap-2 w-fit text-green-600 border-green-200 mt-2">
                                        <Leaf className="h-4 w-4" />
                                        <span>Carbon Savings: {route.carbonSavings}</span>
                                    </Badge>
                                )}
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
    );
}
