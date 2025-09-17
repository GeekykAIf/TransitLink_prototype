
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sun } from 'lucide-react';

export function WeatherWidget() {
  // In a real application, you would fetch this data from a weather API.
  const weatherData = {
    location: 'Kolkata',
    temperature: 32,
    condition: 'Sunny',
    unit: '°C',
  };

  return (
    <Card>
      <CardHeader className="p-4">
        <div className="flex items-center gap-3">
          <Sun className="h-5 w-5 text-amber-500" />
          <div>
            <CardTitle className="text-lg">Today's Weather</CardTitle>
            <CardDescription className="text-sm">Current conditions in {weatherData.location}.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="flex items-center justify-between">
          <div className="text-3xl font-bold">
            {weatherData.temperature}{weatherData.unit}
          </div>
          <div className="text-base font-medium text-muted-foreground">
            {weatherData.condition}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
