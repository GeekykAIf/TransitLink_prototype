
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MapPin, Share2, Loader2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LocationPage() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLoading(false);
        },
        (error) => {
          console.error("Error getting location: ", error);
          toast({
            variant: 'destructive',
            title: 'Location Error',
            description: 'Could not access your location. Please grant permission and try again.',
          });
          setLoading(false);
        },
        { enableHighAccuracy: true }
      );
    } else {
      toast({
        variant: 'destructive',
        title: 'Unsupported',
        description: 'Geolocation is not supported by your browser.',
      });
      setLoading(false);
    }
  }, [toast]);

  const handleShareLocation = () => {
    if (!location) return;
    const shareLink = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
    navigator.clipboard.writeText(shareLink);
    toast({
      title: 'Location Link Copied!',
      description: 'Your location link has been copied to the clipboard.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Share2 className="h-6 w-6 text-primary" />
          <div>
            <CardTitle>My Live Location</CardTitle>
            <CardDescription>View your current location and share it with others.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative h-80 w-full bg-muted rounded-lg flex items-center justify-center border border-dashed">
            <div className="flex flex-col items-center text-center text-muted-foreground gap-2">
                <MapPin className="h-10 w-10 text-muted-foreground/50" />
                <p>A live map showing your location would appear here.</p>
            </div>
        </div>
        
        {loading ? (
            <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Fetching your current location...</span>
            </div>
        ) : location ? (
            <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Latitude</CardDescription>
                            <CardTitle className="text-2xl">{location.latitude.toFixed(6)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Longitude</CardDescription>
                            <CardTitle className="text-2xl">{location.longitude.toFixed(6)}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>
                 <div>
                    <Label htmlFor="share-link" className="text-sm font-medium">Shareable Link</Label>
                    <div className="flex gap-2 mt-1">
                        <Input 
                            id="share-link"
                            readOnly 
                            value={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`} 
                        />
                        <Button onClick={handleShareLocation} size="icon" aria-label="Copy link">
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        ) : (
            <div className="text-center text-destructive-foreground bg-destructive/80 p-4 rounded-md">
                Could not determine your location. Please ensure location services are enabled.
            </div>
        )}
      </CardContent>
    </Card>
  );
}
