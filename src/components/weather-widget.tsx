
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
      <CardHeader>
        <div className="flex items-center gap-3">
          <Sun className="h-6 w-6 text-amber-500" />
          <div>
            <CardTitle>Today's Weather</CardTitle>
            <CardDescription>Current weather conditions in {weatherData.location}.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="text-4xl font-bold">
            {weatherData.temperature}{weatherData.unit}
          </div>
          <div className="text-lg font-medium text-muted-foreground">
            {weatherData.condition}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
