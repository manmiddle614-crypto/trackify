
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { mockRoutes } from '@/lib/data';
import { RecentUpdates } from '@/components/shared/recent-updates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Map as MapIcon, Navigation, Clock, MapPin, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function StudentDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRouteSelect = (routeId: string) => {
    if (routeId) {
      router.push(`/student/map/${routeId}`);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </div>
        
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Student Dashboard</h1>
            <p className="text-xl text-gray-600">Track your campus bus with Trackify</p>
          </div>

          <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <CardTitle className="text-2xl flex items-center">
                <Navigation className="mr-3 h-6 w-6" />
                Route Selection
              </CardTitle>
              <CardDescription className="text-blue-100">
                Choose your route to view live bus locations and arrival times
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="space-y-4">
                  <Label htmlFor="route-select-student" className="text-lg font-semibold text-gray-700">
                    Select Your Route
                  </Label>
                  <Select onValueChange={handleRouteSelect}>
                    <SelectTrigger id="route-select-student" className="h-12 text-lg border-2 border-gray-200 focus:border-blue-500">
                      <SelectValue placeholder="Choose a route to track..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-lg py-3">
                        <div className="flex items-center">
                          <MapIcon className="w-4 h-4 mr-2 text-blue-500" />
                          View All Routes
                        </div>
                      </SelectItem>
                      {mockRoutes.map(route => (
                        <SelectItem key={route.id} value={route.id} className="text-lg py-3">
                          <div className="flex items-center">
                            <span
                              className="w-4 h-4 rounded-full mr-3 inline-block border-2 border-white shadow-sm"
                              style={{ backgroundColor: route.color }}
                            ></span>
                            {route.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="text-center lg:text-right">
                  <Button 
                    onClick={() => router.push('/student/map/all')}
                    size="lg"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <MapIcon className="mr-3 h-5 w-5" />
                    View Full Map
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">Live Tracking</h3>
                <p className="text-gray-600 text-sm">Real-time bus locations updated every few seconds</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">Arrival Times</h3>
                <p className="text-gray-600 text-sm">Accurate ETA predictions for your stop</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Navigation className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">Route Updates</h3>
                <p className="text-gray-600 text-sm">Live notifications about delays or changes</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <RecentUpdates />
    </div>
  );
}

export default function StudentPage() {
  return <StudentDashboard />;
}
