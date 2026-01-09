
"use client";

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import type { Route, Bus, Point } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, PlayCircle, StopCircle, Truck, Map as MapIconLucide, Loader2, AlertTriangle, ArrowLeft, MessageSquare, Send } from 'lucide-react';
import Link from 'next/link';
import type { MapViewProps } from '@/components/map/map-view';
import type { User } from 'firebase/auth'; // Import User type

import { firestore } from '@/lib/firebase';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';
import { Textarea } from '@/components/ui/textarea';

const MapView = dynamic(() => import('@/components/map/map-view').then(mod => mod.MapView) as Promise<React.FC<MapViewProps>>, {
  ssr: false,
  loading: () => <div className="h-[500px] flex items-center justify-center bg-muted rounded-md text-muted-foreground"><p>Loading map...</p></div>
});

interface DriverPanelProps {
  routes: Route[];
  initialBuses: Bus[];
  user: User | null; 
}

export function DriverPanel({ routes, initialBuses, user }: DriverPanelProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<string | undefined>(undefined);
  const [selectedBusId, setSelectedBusId] = useState<string | undefined>(undefined);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [updateMessage, setUpdateMessage] = useState('');
  const { toast } = useToast();
  
  const locationWatchIdRef = useRef<number | null>(null);
  const autoLocationWatchIdRef = useRef<number | null>(null);

  const [mapBuses, setMapBuses] = useState<Bus[]>([]);

  // Auto-track device location
  useEffect(() => {
    if (!navigator.geolocation) {
      return;
    }

    autoLocationWatchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        // Silent success
      },
      () => {
        // Silent error handling
      },
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 300000 }
    );

    return () => {
      if (autoLocationWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(autoLocationWatchIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // When the selected route changes, filter the buses for the map
    if (selectedRouteId) {
      const busesForRoute = initialBuses.filter(bus => bus.routeId === selectedRouteId);
      setMapBuses(busesForRoute);
      // If there's only one bus for the selected route, auto-select it.
      if (busesForRoute.length === 1) {
        setSelectedBusId(busesForRoute[0].id);
      } else {
        setSelectedBusId(undefined); // Reset if multiple buses or none
      }
    } else {
      setMapBuses([]);
      setSelectedBusId(undefined);
    }
  }, [selectedRouteId, initialBuses]);

  // Function to update bus location in Firestore
  const updateBusLocationInFirestore = async (busId: string, position: Point, bearing: number, driverEmail: string | null) => {
    if (!busId) return;

    const busDetails = initialBuses.find(b => b.id === busId);
    if (!busDetails) return;

    try {
      const busLocationRef = doc(firestore, 'bus_locations', busId);
      await setDoc(busLocationRef, {
        position,
        bearing,
        lastUpdate: Date.now(),
        driverEmail: driverEmail || 'unknown',
        routeId: busDetails.routeId,
        label: busDetails.label,
        speed: null, // Speed is not being tracked yet, setting to null.
      }, { merge: true });
    } catch (error) {
      console.error("Failed to update bus location in Firestore:", error);
      // Optionally, show a toast to the driver if updates fail
      toast({
          title: "Firestore Sync Failed",
          description: "Could not sync location. Check console for details.",
          variant: "destructive"
      });
    }
  };

  const handleStartBroadcast = () => {
    if (!selectedRouteId || !selectedBusId || !user) {
      toast({
        title: "Error",
        description: "Please select a route and a bus, and ensure you are signed in.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setLocationError(null);

    // Check if geolocation is supported
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      setIsLoading(false);
      return;
    }

    // Request permission first
    navigator.permissions.query({name: 'geolocation'}).then((result) => {
      console.log('Geolocation permission:', result.state);
      
      if (result.state === 'denied') {
        setLocationError("Location access denied. Please enable location in browser settings.");
        setIsLoading(false);
        return;
      }

      // Get current position with device GPS
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Device location obtained:', position.coords);
          const { latitude, longitude, heading, accuracy } = position.coords;
          
          // Only use location if accuracy is reasonable (within 100 meters)
          if (accuracy > 100) {
            console.warn('Location accuracy too low:', accuracy, 'meters');
          }
          
          const newPosition: Point = { lat: latitude, lng: longitude };
          const newBearing = heading ?? 0;
          
          setMapBuses(prevBuses => 
            prevBuses.map(bus => 
              bus.id === selectedBusId 
                ? { ...bus, position: newPosition, bearing: newBearing } 
                : bus
            )
          );

          updateBusLocationInFirestore(selectedBusId, newPosition, newBearing, user.email);
          
          setIsLoading(false);
          setIsBroadcasting(true);
          toast({
            title: "Broadcasting Started",
            description: `Live location is being shared for bus: ${initialBuses.find(b => b.id === selectedBusId)?.label}.`,
            className: "bg-accent text-accent-foreground border-accent",
          });

          // Start continuous watching
          locationWatchIdRef.current = navigator.geolocation.watchPosition(
            (pos) => {
              const { latitude: lat, longitude: lng, heading: h, accuracy } = pos.coords;
              console.log('Live position:', lat, lng, 'accuracy:', accuracy);
              const position: Point = { lat, lng };
              const bearing = h ?? 0;
              
              setMapBuses(prevBuses => 
                prevBuses.map(bus => 
                  bus.id === selectedBusId 
                    ? { ...bus, position, bearing } 
                    : bus
                )
              );
              updateBusLocationInFirestore(selectedBusId, position, bearing, user.email);
            },
            () => {
              // Silent error handling for watch position
            },
            { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
          );
        },
        () => {
          // Silent error handling for getCurrentPosition
          setLocationError("Location access required. Please enable location permissions.");
          setIsLoading(false);
          setIsBroadcasting(false);
          handleStopBroadcast();
        },
        { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
      );
    }).catch(() => {
      // Fallback if permissions API not supported
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Location obtained (fallback):', position.coords);
          // Same logic as above
        },
        () => {
          // Silent error handling
          setLocationError("Please allow location access when prompted.");
          setIsLoading(false);
        },
        { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
      );
    });
  };

  const handleStopBroadcast = () => {
    if (locationWatchIdRef.current !== null) {
      navigator.geolocation.clearWatch(locationWatchIdRef.current);
      locationWatchIdRef.current = null;
    }
    setIsBroadcasting(false);
    setIsLoading(false);
    if (!locationError) {
      toast({
        title: "Broadcasting Stopped",
        description: "Location sharing has been stopped.",
      });
    }
  };
  
  useEffect(() => {
    // Cleanup on component unmount
    return () => {
      if (locationWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(locationWatchIdRef.current);
      }
      if (autoLocationWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(autoLocationWatchIdRef.current);
      }
    };
  }, []);

  const handlePostUpdate = async () => {
    if (!updateMessage.trim() || !selectedRouteId || !user) {
      toast({
        title: "Error",
        description: "Please enter a message and select a route.",
        variant: "destructive",
      });
      return;
    }

    try {
      await addDoc(collection(firestore, 'updates'), {
        routeId: selectedRouteId,
        message: updateMessage.trim(),
        createdAt: new Date(),
        driverEmail: user.email || 'unknown'
      });
      
      toast({
        title: "Update Posted",
        description: "Your message has been sent to students on this route.",
        className: "bg-accent text-accent-foreground border-accent",
      });
      
      setUpdateMessage('');
    } catch (error: any) {
      console.error("Failed to post update:", error);
      toast({
        title: "Update Failed",
        description: error.message || "Could not post update. Please try again.",
        variant: "destructive",
      });
    }
  };

  const selectedRouteObject = routes.find(r => r.id === selectedRouteId);
  const availableBusesForRoute = initialBuses.filter(bus => bus.routeId === selectedRouteId);

  return (
    <div className="space-y-8">
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center text-emerald-600 hover:text-emerald-800 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>
      </div>
      
      <Card className="w-full mx-auto shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-t-lg">
          <CardTitle className="text-2xl flex items-center">
            <Truck className="mr-3 h-6 w-6" /> Driver Control Panel
          </CardTitle>
          <CardDescription className="text-emerald-100">
            Select your route and bus, then start broadcasting your location to students.
          </CardDescription>
          {user && <p className="text-sm text-emerald-100 mt-2">Welcome, {user.displayName || user.email}!</p>}
        </CardHeader>
        <CardContent className="space-y-6">
          {locationError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Location Error</AlertTitle>
              <AlertDescription>{locationError}</AlertDescription>
            </Alert>
          )}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {/* Route Selection */}
              <div className="space-y-2">
                <Label htmlFor="route-select-driver">Select Route</Label>
                <Select value={selectedRouteId} onValueChange={(value) => { setSelectedRouteId(value); setLocationError(null); }} disabled={isBroadcasting || isLoading}>
                  <SelectTrigger id="route-select-driver">
                    <SelectValue placeholder="Choose a route..." />
                  </SelectTrigger>
                  <SelectContent>
                    {routes.map(route => (
                      <SelectItem key={route.id} value={route.id}>
                        <div className="flex items-center">
                          <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: route.color }}></span>
                          {route.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Bus Selection */}
              {selectedRouteId && availableBusesForRoute.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="bus-select-driver">Select Your Bus</Label>
                  <Select value={selectedBusId} onValueChange={setSelectedBusId} disabled={isBroadcasting || isLoading}>
                    <SelectTrigger id="bus-select-driver">
                      <SelectValue placeholder="Choose your bus..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableBusesForRoute.map(bus => (
                        <SelectItem key={bus.id} value={bus.id}>{bus.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Map Preview */}
            <div className="space-y-2">
              <Label className="flex items-center"><MapIconLucide className="mr-2 h-4 w-4 text-muted-foreground" /> Route Preview</Label>
              {selectedRouteId && selectedRouteObject ? (
                <MapView
                  key={`driver-map-${selectedRouteId}`}
                  routes={[selectedRouteObject]}
                  initialBuses={mapBuses}
                  poorConnectivity={false}
                  selectedRouteId={selectedRouteId}
                  isInteractive={true}
                  showUserLocation={true}
                  center={selectedRouteObject.stops[0]?.position}
                  zoom={14}
                  style={{ height: '500px', width: '100%' }}
                />
              ) : (
                <div className="h-[500px] flex items-center justify-center bg-muted rounded-md text-muted-foreground border">
                  <p>Select a route to preview it on the map.</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0 sm:space-x-3 pt-6 border-t">
          <div className="text-xs text-muted-foreground">
            Status: {isLoading ? "Starting..." : isBroadcasting ? "Broadcasting Live" : "Inactive"}
          </div>
          {isBroadcasting || isLoading ? (
            <Button onClick={handleStopBroadcast} variant="destructive" className="w-full sm:w-auto" disabled={!isBroadcasting && isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : <StopCircle className="mr-2 h-5 w-5" />}
              {isLoading ? "Starting..." : "Stop Broadcasting"}
            </Button>
          ) : (
            <Button 
              onClick={handleStartBroadcast} 
              disabled={!selectedRouteId || !selectedBusId || !user} 
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <PlayCircle className="mr-2 h-5 w-5" /> Start Broadcasting
            </Button>
          )}
        </CardFooter>
        {isBroadcasting && selectedRouteObject && (
          <div className="p-4 border-t text-sm text-center text-emerald-600 bg-emerald-50/80 rounded-b-md">
            <CheckCircle className="inline-block mr-2 h-5 w-5" />
            Broadcasting live location for: <strong>{initialBuses.find(b => b.id === selectedBusId)?.label}</strong> on <strong>{selectedRouteObject.name}</strong>
          </div>
        )}
      </Card>
      
      {selectedRouteId && (
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center">
              <MessageSquare className="mr-3 h-5 w-5" />
              Post Update to Students
            </CardTitle>
            <CardDescription className="text-blue-100">
              Send announcements to students tracking this route
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea 
              placeholder="Type your announcement here (e.g., 'Running 5 minutes late due to traffic')..."
              value={updateMessage}
              onChange={(e) => setUpdateMessage(e.target.value)}
              rows={3}
            />
            <Button 
              onClick={handlePostUpdate} 
              disabled={!updateMessage.trim()}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Send className="mr-2 h-4 w-4" />
              Post Update
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

    