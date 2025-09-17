
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Leaf, BarChart2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function CarbonFootprintPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Leaf className="h-6 w-6 text-green-500" />
          <CardTitle>My Carbon Footprint</CardTitle>
        </div>
        <CardDescription>An overview of your CO2 savings from using eco-friendly routes.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium text-muted-foreground">Total CO2 Saved</p>
                <p className="text-3xl font-bold text-green-600">42.5 kg</p>
            </div>
             <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium text-muted-foreground">Green Trips Taken</p>
                <p className="text-3xl font-bold">15</p>
            </div>
             <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium text-muted-foreground">Best Month</p>
                <p className="text-3xl font-bold">May</p>
            </div>
        </div>
        <Separator />
         <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BarChart2 className="h-5 w-5" />
                Monthly Savings
            </h3>
            <div className="relative h-[300px] w-full bg-muted rounded-lg flex items-center justify-center border border-dashed">
                 <div className="flex flex-col items-center text-center text-muted-foreground gap-2">
                    <BarChart2 className="h-10 w-10 text-muted-foreground/50" />
                    <p className="text-sm">A chart showing your monthly CO2 savings would appear here.</p>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
