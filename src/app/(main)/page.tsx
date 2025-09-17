
import { RoutePlannerForm } from '@/components/route-planner-form';
import { WeatherWidget } from '@/components/weather-widget';
import { Suspense } from 'react';

export default function Home() {
  return (
    <div className="space-y-8">
      <WeatherWidget />
      <Suspense fallback={<div>Loading form...</div>}>
        <RoutePlannerForm />
      </Suspense>
    </div>
  );
}
