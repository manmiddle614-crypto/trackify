
import type { SVGProps } from 'react';

// This custom SVG icon might be less directly used with Leaflet if default markers or DivIcons are preferred.
// However, it can still be used within a DivIcon if needed.

export function BusStopIcon({ color = "currentColor", ...props }: SVGProps<SVGSVGElement> & { color?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {/* A simplified bus stop icon for potential use in DivIcon */}
      <rect x="4" y="4" width="16" height="16" rx="2" fill="hsl(var(--muted))" stroke="hsl(var(--muted-foreground))" />
      <path d="M4 9h16" stroke="hsl(var(--muted-foreground))" />
      <circle cx="8" cy="15" r="1" fill="hsl(var(--foreground))" />
      <circle cx="16" cy="15" r="1" fill="hsl(var(--foreground))" />
      <path d="M8 12v-2" stroke="hsl(var(--foreground))"/>
      <path d="M16 12v-2" stroke="hsl(var(--foreground))"/>
      <path d="M12 4V2M12 22V20" stroke="hsl(var(--muted-foreground))" />

      {/* Original design below - might be too complex for a small map marker */}
      {/* <circle cx="12" cy="12" r="3" fill={color} />
      <line x1="12" y1="1" x2="12" y2="9" />
      <line x1="12" y1="15" x2="12" y2="23" />
      <line x1="1" y1="12" x2="9" y2="12" />
      <line x1="15" y1="12" x2="23" y2="12" /> */}
    </svg>
  );
}
