
'use client';

import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Ticket, Leaf, Clock, Wallet, Trash2 } from 'lucide-react';
import { useBooking } from '@/context/booking-context';
import { Badge } from '@/components/ui/badge';
import { TransportIcon } from '@/components/transport-icon';
import { Separator } from '@/components/ui/separator';
import ClientOnly from '@/components/client-only';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';


function BookingsList() {
  const { bookings, removeBooking } = useBooking();
  const { toast } = useToast();

  if (bookings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 text-center text-muted-foreground p-12 border-dashed border-2 rounded-lg">
        <Ticket className="h-16 w-16 text-muted-foreground/50" />
        <h2 className="text-xl font-semibold text-foreground">No Bookings Yet</h2>
        <p className="max-w-xs">Your upcoming and past bookings will appear here once you've made a reservation.</p>
      </div>
    );
  }
  
  const handleCancelBooking = (index: number, routeName: string) => {
    removeBooking(index);
    toast({
        title: "Booking Cancelled",
        description: `Your booking for "${routeName}" has been cancelled.`,
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {bookings.map((route, index) => (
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
                 <CardFooter className="flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">Booked on {new Date().toLocaleDateString()}</p>
                     <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Cancel
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently cancel your booking for "{route.routeName}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Go Back</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleCancelBooking(index, route.routeName)}>
                            Yes, Cancel Booking
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </CardFooter>
            </Card>
        ))}
    </div>
  );
}


export default function BookingsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Bookings</CardTitle>
      </CardHeader>
      <CardContent>
         <ClientOnly>
            <BookingsList />
         </ClientOnly>
      </CardContent>
    </Card>
  );
}
