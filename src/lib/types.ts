
export interface Point {
  lat: number;
  lng: number;
}

export interface BusStop {
  id: string;
  name: string;
  position: Point;
  servicedByRoutes?: string[]; // Array of route IDs
}

export interface Route {
  id: string;
  name: string;
  color: string; // hex color string e.g., "#FF0000"
  stops: BusStop[];
  // A series of points defining the route path for drawing
  pathSegments: Point[][]; 
}

export interface Bus {
  id: string;
  routeId: string;
  // Current position as lat/lng coordinates
  position: Point; 
  speed: number | null; // km/h
  lastUpdate: number; // timestamp
  label: string; // e.g. "Bus A1"
  bearing?: number; // Optional: bearing/direction of the bus in degrees
}

export interface RouteUpdate {
  id: string;
  routeId: string;
  message: string;
  timestamp: number;
  driverEmail: string;
}
