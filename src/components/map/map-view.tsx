
"use client";

import React, { useEffect, useRef, useId, useState, useCallback } from "react";
import L from "leaflet";
import type { LatLngExpression, DivIcon, Map as LeafletMap } from "leaflet";
import type { Route, Bus, BusStop, Point } from '@/lib/types';
import { Bus as BusIconLucide, User as UserIcon, LocateFixed } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import "leaflet/dist/leaflet.css";

// --- Leaflet Icon Setup ---
if (typeof L !== "undefined") {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

const defaultCenter: LatLngExpression = [15.8590, 74.5076];
const defaultZoom = 12;

// --- Custom Icon Creation ---
const busStopIcon = (routeColors: string[] = ["hsl(var(--muted))"]) => {
  const size = 20;
  const dotSize = 6;
  const PADDING = 2;
  const totalDotWidth = routeColors.length * dotSize + (routeColors.length - 1) * PADDING;
  const startOffset = (size - totalDotWidth) / 2;

  const dotsHtml = routeColors.map((color, index) => {
      return `<div style="position:absolute; top:${(size - dotSize) / 2}px; left:${startOffset + index * (dotSize + PADDING)}px; width:${dotSize}px; height:${dotSize}px; background-color:${color}; border-radius:50%; border:1px solid hsl(var(--card-foreground));"></div>`;
    }).join("");

  return L.divIcon({
    html: `<div style="width:${size}px; height:${size}px; background-color:hsl(var(--card)); border:2px solid hsl(var(--card-foreground)); border-radius:50%; position:relative; box-shadow:0 0 5px rgba(0,0,0,0.3);">${dotsHtml}</div>`,
    className: "custom-bus-stop-icon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    tooltipAnchor: [size / 2, -size / 4],
  });
};

const userLocationIcon = L.divIcon({
  html: renderToStaticMarkup(
    <div className="relative flex items-center justify-center">
      <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-md"></div>
      <div className="absolute w-8 h-8 bg-blue-500/20 rounded-full animate-pulse"></div>
    </div>
  ),
  className: 'user-location-icon',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// --- Recenter/Follow Me Button ---
function RecenterButtonElement({ onRecenter, isFollowing }: { onRecenter: () => void; isFollowing: boolean }) {
  return (
    <div className="leaflet-bottom leaflet-right">
        <div className="leaflet-control">
            <Button
              variant="outline"
              size="icon"
              className={cn(
                "bg-card hover:bg-accent text-card-foreground hover:text-accent-foreground shadow-md",
                isFollowing && "bg-accent text-accent-foreground"
              )}
              onClick={onRecenter}
              title="Recenter map / Follow me"
            >
              <LocateFixed className="h-5 w-5" />
            </Button>
        </div>
    </div>
  );
}

// --- Main MapView Component ---
export interface MapViewProps {
  routes: Route[];
  initialBuses: Bus[];
  poorConnectivity: boolean;
  selectedRouteId?: string | null;
  center?: LatLngExpression;
  zoom?: number;
  isInteractive?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  showUserLocation?: boolean;
}

export function MapView({
  routes,
  initialBuses,
  poorConnectivity,
  selectedRouteId,
  center: initialCenter = defaultCenter,
  zoom: initialZoom = defaultZoom,
  isInteractive = true,
  style = { height: "600px", width: "100%" },
  children,
  showUserLocation = false,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const busMarkersRef = useRef<Record<string, L.Marker>>({});
  const routeLayersRef = useRef<L.FeatureGroup>(L.featureGroup());
  const stopMarkersRef = useRef<L.FeatureGroup>(L.featureGroup());
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [isFollowingUser, setIsFollowingUser] = useState(false);
  const [userPosition, setUserPosition] = useState<Point | null>(null);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
            center: initialCenter,
            zoom: initialZoom,
            zoomControl: isInteractive,
            attributionControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);

        if (!isInteractive) {
            map.dragging.disable();
            map.scrollWheelZoom.disable();
            map.doubleClickZoom.disable();
        }
        
        map.on('dragstart', () => setIsFollowingUser(false));
        map.on('zoomstart', () => setIsFollowingUser(false));
        
        routeLayersRef.current.addTo(map);
        stopMarkersRef.current.addTo(map);

        mapInstanceRef.current = map;
    }

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isInteractive, initialCenter, initialZoom]);


  // Update Routes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    routeLayersRef.current.clearLayers();
    routes.forEach((route) => {
        const isSelected = route.id === selectedRouteId;
        const displayOpacity = selectedRouteId && !isSelected ? 0.3 : 0.9;
        const displayWeight = selectedRouteId ? (isSelected ? 6 : 3) : 4;
        route.pathSegments.forEach((segment) => {
            const polyline = L.polyline(segment.map(p => [p.lat, p.lng] as LatLngExpression), {
                color: route.color,
                weight: displayWeight,
                opacity: displayOpacity,
                className: cn(poorConnectivity && "opacity-30"),
            });
            routeLayersRef.current.addLayer(polyline);
        });
    });
  }, [routes, selectedRouteId, poorConnectivity]);

  // Update Stops
  const uniqueStops = React.useMemo(() => {
    const allStops = new Map<string, BusStop & { servicedByRoutesDetails: { id: string; name: string; color: string }[] }>();
    routes.forEach((route) => {
      route.stops.forEach((stop) => {
        const routeDetail = { id: route.id, name: route.name, color: route.color };
        const existingStop = allStops.get(stop.id);
        if (!existingStop) {
          allStops.set(stop.id, { ...stop, servicedByRoutesDetails: [routeDetail] });
        } else if (!existingStop.servicedByRoutesDetails?.find(rd => rd.id === route.id)) {
          existingStop.servicedByRoutesDetails?.push(routeDetail);
        }
      });
    });
    return Array.from(allStops.values());
  }, [routes]);
  
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    stopMarkersRef.current.clearLayers();
    uniqueStops.forEach(stop => {
        const stopRouteColors = stop.servicedByRoutesDetails?.map(r => r.color) || ["hsl(var(--muted))"];
        const isStopOnSelectedRoute = selectedRouteId && stop.servicedByRoutesDetails?.some(r => r.id === selectedRouteId);
        const stopOpacity = selectedRouteId && !isStopOnSelectedRoute ? 0.5 : 1;

        const marker = L.marker([stop.position.lat, stop.position.lng], {
            icon: busStopIcon(stopRouteColors),
            opacity: stopOpacity
        });

        const tooltipContent = `
            <div class="font-semibold text-base">${stop.name}</div>
            ${stop.servicedByRoutesDetails ? `
            <div class="text-xs mt-1 space-y-0.5">
                <p class="font-medium">Serviced by:</p>
                ${stop.servicedByRoutesDetails.map(r => `
                    <div class="flex items-center">
                        <span class="w-2.5 h-2.5 rounded-full mr-1.5 inline-block border border-white" style="background-color: ${r.color}"></span>
                        ${r.name}
                    </div>
                `).join('')}
            </div>` : ''}
        `;
        marker.bindTooltip(tooltipContent, { sticky: true });
        stopMarkersRef.current.addLayer(marker);
    });
  }, [uniqueStops, selectedRouteId]);

  // Update Buses
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const currentBuses = selectedRouteId
      ? initialBuses.filter((bus) => bus.routeId === selectedRouteId)
      : initialBuses;
      
    const activeBusIds = new Set(currentBuses.map(b => b.id));

    // Remove old markers
    Object.keys(busMarkersRef.current).forEach(busId => {
        if (!activeBusIds.has(busId)) {
            busMarkersRef.current[busId].remove();
            delete busMarkersRef.current[busId];
        }
    });

    currentBuses.forEach(bus => {
        const route = routes.find(r => r.id === bus.routeId);
        if (!route || !bus.position) return;

        const busIconHtml = renderToStaticMarkup(
            <div style={{ transform: `rotate(${bus.bearing || 0}deg)`, transition: "transform 0.5s linear", width: "32px", height: "32px" }}>
              <div style={{ width: "100%", height: "100%", backgroundColor: route.color, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px white, 0 2px 5px rgba(0,0,0,0.3)" }}>
                <BusIconLucide style={{ color: "white" }} width={18} height={18} />
              </div>
            </div>
          );
        const currentBusIcon = L.divIcon({
            html: busIconHtml,
            className: "leaflet-animated-bus-icon",
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -16],
        });

        const popupContent = `
            <div class="font-semibold">${bus.label} (${route.name})</div>
            <div>Speed: ${bus.speed !== null ? `${bus.speed.toFixed(0)} km/h` : "N/A"}</div>
            <div>Last Update: ${new Date(bus.lastUpdate).toLocaleTimeString()}</div>
        `;

        if (busMarkersRef.current[bus.id]) {
            // Update existing marker
            busMarkersRef.current[bus.id].setLatLng(bus.position);
            busMarkersRef.current[bus.id].setIcon(currentBusIcon);
            busMarkersRef.current[bus.id].setPopupContent(popupContent);
        } else {
            // Create new marker
            const marker = L.marker(bus.position, { icon: currentBusIcon }).addTo(map);
            marker.bindPopup(popupContent);
            busMarkersRef.current[bus.id] = marker;
        }
    });

  }, [initialBuses, selectedRouteId, routes]);


  // Handle User Location
  useEffect(() => {
    if (!showUserLocation) {
        if(userMarkerRef.current && mapInstanceRef.current) {
            mapInstanceRef.current.removeLayer(userMarkerRef.current);
            userMarkerRef.current = null;
        }
        setUserPosition(null);
        return;
    };
    
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const newPos = { lat: position.coords.latitude, lng: position.coords.longitude };
        setUserPosition(newPos);
      },
      () => {}, // Silent error handling
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 300000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [showUserLocation]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !userPosition) return;
  
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(userPosition);
    } else {
      userMarkerRef.current = L.marker(userPosition, { icon: userLocationIcon }).addTo(map);
      userMarkerRef.current.bindTooltip("Your Location");
    }
  
    if (isFollowingUser) {
      map.flyTo([userPosition.lat, userPosition.lng], 16, { animate: true, duration: 1.5 });
    }
  }, [userPosition, isFollowingUser]);


  const handleRecenter = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
  
    // Prioritize following the user if their location is available and enabled.
    if (showUserLocation && userPosition) {
      setIsFollowingUser(true);
      map.flyTo([userPosition.lat, userPosition.lng], 16);
      return;
    }

    // Fallback to buses if user location isn't available.
    const visibleBuses = initialBuses.filter(bus => bus.position && (!selectedRouteId || bus.routeId === selectedRouteId));
  
    if (visibleBuses.length > 0) {
      if (visibleBuses.length === 1) {
        // If there's only one bus, fly to it.
        map.flyTo(visibleBuses[0].position, 16);
      } else {
        // If there are multiple buses, fit them all in view.
        const busPoints = visibleBuses.map(bus => [bus.position.lat, bus.position.lng] as LatLngExpression);
        const bounds = L.latLngBounds(busPoints);
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [70, 70], maxZoom: 16 });
        }
      }
      setIsFollowingUser(false);
    }
  }, [initialBuses, selectedRouteId, showUserLocation, userPosition]);

  // Auto-focus logic
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || isFollowingUser) return;
    
    const busesInView = initialBuses.filter(b => b.position && (!selectedRouteId || b.routeId === selectedRouteId));
    
    let bounds: L.LatLngBounds | undefined;

    if (busesInView.length > 0) {
        bounds = L.latLngBounds(busesInView.map(bus => [bus.position.lat, bus.position.lng]));
    } else if (selectedRouteId) {
        const route = routes.find(r => r.id === selectedRouteId);
        if (route?.pathSegments.flat().length) {
           bounds = L.latLngBounds(route.pathSegments.flat().map(p => [p.lat, p.lng]));
        }
    } else if (routes.length > 0) {
        const allPoints = routes.flatMap(r => r.pathSegments.flat().map(p => [p.lat, p.lng]));
        if (allPoints.length > 0) {
          bounds = L.latLngBounds(allPoints);
        }
    }
    
    if (bounds && bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }
  }, [selectedRouteId, routes, initialBuses, isFollowingUser]);


  return (
    <div className="relative rounded-lg shadow-lg overflow-hidden border-2 border-border" data-ai-hint="map campus" style={style}>
        <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }} />
        {children}
        {isInteractive && <RecenterButtonElement onRecenter={handleRecenter} isFollowing={isFollowingUser} />}
    </div>
  );
}

    

    
