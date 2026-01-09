
"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useParams, useRouter } from 'next/navigation';
import { mockRoutes, mockBuses } from '@/lib/data';
import { ConnectivityStatus } from '@/components/connectivity-status';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Wifi, WifiOff, Settings2, ArrowLeft, Locate, X, Bell, Star, Volume2, VolumeX, Clock } from 'lucide-react';
import type { MapViewProps } from '@/components/map/map-view';
import { CommentCard } from '@/components/shared/comment-card';
import { RouteUpdates } from '@/components/shared/route-updates';
import { Chatbot } from '@/components/chatbot/chatbot';
import { firestore } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import type { Bus } from '@/lib/types';


const MapView = dynamic(() => import('@/components/map/map-view').then(mod => mod.MapView) as Promise<React.FC<MapViewProps>>, {
  ssr: false,
  loading: () => (
    <div
      style={{ height: '600px', width: '100%' }} // Ensure loading placeholder has dimensions
      className="flex items-center justify-center bg-muted rounded-lg shadow-lg border-2 border-border"
      data-ai-hint="map placeholder"
    >
      <p className="text-muted-foreground">Loading map...</p>
    </div>
  )
});

export default function StudentMapPage() {
  const params = useParams();
  const router = useRouter();
  const routeIdFromUrl = Array.isArray(params.routeId) ? params.routeId[0] : params.routeId;

  const [isOnline, setIsOnline] = useState(true);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  
  const selectedRouteId = routeIdFromUrl === "all" ? null : routeIdFromUrl;

  // Initialize with an empty array and populate from Firestore.
  const [liveBuses, setLiveBuses] = useState<Bus[]>([]);
  const [notifications, setNotifications] = useState<Array<{id: string, message: string, timestamp: number, type: 'arrival' | 'message'}>>([]);
  const [currentStop, setCurrentStop] = useState<string>('Main Gate');
  const [favoriteRoutes, setFavoriteRoutes] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [busETA, setBusETA] = useState<{[busId: string]: number}>({});

  const handleRouteSelect = (newRouteId: string) => {
    router.push(`/student/map/${newRouteId}`);
  };

  const testNotification = () => {
    addNotification(`🚌 Bus A1 has arrived at ${currentStop} (CBT → Polytechnic College)`);
    if (soundEnabled) playNotificationSound();
  };

  const playNotificationSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
    audio.volume = 0.3;
    audio.play().catch(() => {});
  };

  const toggleFavoriteRoute = (routeId: string) => {
    setFavoriteRoutes(prev => 
      prev.includes(routeId) 
        ? prev.filter(id => id !== routeId)
        : [...prev, routeId]
    );
  };

  const calculateETA = (bus: Bus, userLocation?: {lat: number, lng: number}) => {
    if (!bus.position || !bus.speed || !userLocation) return null;
    
    const distance = Math.sqrt(
      Math.pow(bus.position.lat - userLocation.lat, 2) + 
      Math.pow(bus.position.lng - userLocation.lng, 2)
    ) * 111000;
    
    const speedMs = (bus.speed || 30) * 0.277778;
    return Math.round(distance / speedMs / 60);
  };

  const addNotification = (message: string, type: 'arrival' | 'message' = 'arrival') => {
    const notification = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      message,
      timestamp: Date.now(),
      type
    };
    setNotifications(prev => [notification, ...prev.slice(0, 4)]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, type === 'message' ? 8000 : 5000);
  };

  const checkBusAtStop = (bus: Bus, stops: any[]) => {
    const PROXIMITY_THRESHOLD = 0.0005; // ~50 meters
    
    stops.forEach(stop => {
      const distance = Math.sqrt(
        Math.pow(bus.position.lat - stop.position.lat, 2) + 
        Math.pow(bus.position.lng - stop.position.lng, 2)
      );
      
      if (distance <= PROXIMITY_THRESHOLD) {
        const route = mockRoutes.find(r => r.id === bus.routeId);
        addNotification(`🚌 ${bus.label} has arrived at ${stop.name} (${route?.name})`);
      }
    });
  };
  
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    if (typeof window !== 'undefined') {
        setIsOnline(navigator.onLine);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
    }



    // --- Firestore Real-time Listener for Bus Locations ---
    const busLocationCollection = collection(firestore, 'bus_locations');
    
    // Listen to all bus locations. We can filter on the client if needed.
    const unsubscribeBuses = onSnapshot(busLocationCollection, (snapshot) => {
      const updatedBuses = new Map(liveBuses.map(b => [b.id, b]));
      const previousBuses = new Map(liveBuses.map(b => [b.id, b]));

      snapshot.docChanges().forEach((change) => {
        const busId = change.doc.id;
        const data = change.doc.data();

        if (change.type === "removed") {
          updatedBuses.delete(busId);
        } else { // "added" or "modified"
          const mockBus = mockBuses.find(b => b.id === busId);
          
          const newBusData: Bus = {
            id: busId,
            routeId: data.routeId || mockBus?.routeId,
            position: data.position,
            label: data.label || mockBus?.label || "Unknown Bus",
            bearing: data.bearing,
            lastUpdate: data.lastUpdate,
            speed: data.speed ?? null,
          };
          
          // Check if bus reached a stop
          if (change.type === "modified" && newBusData.position) {
            const route = mockRoutes.find(r => r.id === newBusData.routeId);
            if (route && (!selectedRouteId || selectedRouteId === newBusData.routeId)) {
              checkBusAtStop(newBusData, route.stops);
            }
          }
          
          updatedBuses.set(busId, newBusData);
        }
      });
      
      setLiveBuses(Array.from(updatedBuses.values()));

    }, (error) => {
      console.error("Error listening to bus locations:", error);
    });

    // --- Firestore Real-time Listener for Driver Messages ---
    const updatesCollection = collection(firestore, 'updates');
    const unsubscribeMessages = onSnapshot(updatesCollection, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const data = change.doc.data();
          const messageRouteId = data.routeId;
          
          // Show message if it's for current route or all routes
          if (!selectedRouteId || selectedRouteId === messageRouteId || messageRouteId === 'all') {
            const route = mockRoutes.find(r => r.id === messageRouteId);
            const routeName = route?.name || 'All Routes';
            
            addNotification(`📢 Driver Update (${routeName}): ${data.message}`, 'message');
            if (soundEnabled) playNotificationSound();
          }
        }
      });
    }, (error) => {
      console.error("Error listening to driver messages:", error);
    });

    return () => {
      clearInterval(timer);
      unsubscribeBuses(); // Detach bus listener on cleanup
      unsubscribeMessages(); // Detach message listener on cleanup
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []); // Note: `liveBuses` is removed from deps to avoid re-subscribing on every update. The Map logic handles updates correctly.
  
  const selectedRouteName = selectedRouteId ? mockRoutes.find(r => r.id === selectedRouteId)?.name : "All Routes";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Notifications */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 space-y-2 w-full max-w-md">
        {notifications.map((notification) => {
          const isMessage = notification.type === 'message';
          const bgColor = isMessage ? 'bg-blue-500 border-blue-400' : 'bg-green-500 border-green-400';
          const hoverColor = isMessage ? 'hover:bg-blue-600' : 'hover:bg-green-600';
          
          return (
            <div
              key={notification.id}
              className={`${bgColor} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-top duration-500 border-2`}
            >
              <Bell className="h-6 w-6 animate-bounce" />
              <span className="font-semibold text-sm flex-1">{notification.message}</span>
              <button
                onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
                className={`ml-2 ${hoverColor} rounded-full p-1 transition-colors`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col space-y-8">
          <RouteUpdates routeId={selectedRouteId} />
          
          <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
                  <div className="flex items-center justify-between">
                      <div>
                          <Button variant="ghost" size="sm" onClick={() => router.push('/student')} className="mb-3 text-blue-100 hover:text-white hover:bg-white/20">
                              <ArrowLeft className="mr-2 h-4 w-4" />
                              Back to Route Selection
                          </Button>
                          <CardTitle className="text-3xl font-bold">Trackify Live</CardTitle>
                          <CardDescription className="text-blue-100">
                              Showing live map for: <strong className="text-white">{selectedRouteName}</strong>
                          </CardDescription>
                      </div>
                      <div className="text-right">
                          {currentTime && <p className="text-lg font-medium text-blue-100">{currentTime.toLocaleTimeString()}</p>}
                          <Button
                              onClick={() => setIsOnline(prev => !prev)}
                              variant="ghost"
                              size="sm"
                              className="mt-1 text-xs text-blue-200 hover:text-white hover:bg-white/20"
                              title="Developer: Toggle connection status"
                          >
                              {isOnline ? <WifiOff className="mr-1 h-3 w-3" /> : <Wifi className="mr-1 h-3 w-3" />}
                              Dev: Sim ({isOnline ? "Online" : "Offline"}) <Settings2 className="ml-1 h-3 w-3"/>
                          </Button>
                      </div>
                </div>
            </CardHeader>
              <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
                      <div className="flex-1 w-full">
                          <Label htmlFor="route-select-student" className="text-lg font-semibold text-gray-700 mb-2 block">Change Route</Label>
                          <Select onValueChange={handleRouteSelect} value={selectedRouteId || "all"}>
                              <SelectTrigger id="route-select-student" className="w-full h-12 text-lg border-2 border-gray-200 focus:border-blue-500">
                              <SelectValue placeholder="View All Routes" />
                              </SelectTrigger>
                            <SelectContent>
                            <SelectItem value="all">View All Routes</SelectItem>
                            {mockRoutes.map(route => (
                                <SelectItem key={route.id} value={route.id}>
                                <div className="flex items-center">
                                    <span
                                    className="w-3 h-3 rounded-full mr-2 inline-block"
                                    style={{ backgroundColor: route.color }}
                                    ></span>
                                    {route.name}
                                </div>
                                </SelectItem>
                            ))}

                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <ConnectivityStatus isOnline={isOnline} />
            </CardContent>
        </Card>

      <MapView
        key={`student-map-${selectedRouteId || 'all'}`}
        routes={mockRoutes}
        initialBuses={liveBuses}
        poorConnectivity={!isOnline}
        selectedRouteId={selectedRouteId}
        isInteractive={true}
        showUserLocation={false} 
        style={{ height: '600px', width: '100%' }}
      />

          <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-lg">
              <CardTitle className="text-xl flex items-center">
                <Locate className="mr-3 h-5 w-5" />
                Route Legend
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ul className="space-y-3">
                {mockRoutes.map(route => (
                  <li key={route.id} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span
                      className="w-5 h-5 rounded-full mr-3 inline-block border-2 border-white shadow-sm"
                      style={{ backgroundColor: route.color }}
                    ></span>
                    <span className="font-medium text-gray-800">{route.name}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
      </Card>

      <CommentCard />
        </div>
      </div>
      <Chatbot />
    </div>
  );
}
