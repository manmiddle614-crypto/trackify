
"use client";

// This component might not be directly used if Leaflet's <Popup> is preferred for simplicity.
// However, if a custom floating tooltip outside the map pane is still desired, it could be adapted.
// For now, we'll rely on Leaflet's built-in Popup/Tooltip mechanisms within MapView.tsx.

import type { Bus } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';

interface BusInfoTooltipProps {
  bus: Bus | null;
  onClose?: () => void; // Optional if using Leaflet's built-in close
  // Position might be managed by Leaflet if used as a Popup
  // position: { top: number; left: number } | null; 
}

export function BusInfoTooltip({ bus, onClose }: BusInfoTooltipProps) {
  if (!bus) return null;

  // This component would typically be part of a Leaflet <Popup> content now.
  // Example of how it could be structured if rendered inside a Popup:
  return (
    <div className="w-56"> {/* Max width for popup consistency */}
      <CardHeader className="flex flex-row items-center justify-between p-2 space-y-0 border-b">
        <CardTitle className="text-sm font-medium font-headline">{bus.label} Info</CardTitle>
        {onClose && <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg leading-none p-1">&times;</button>}
      </CardHeader>
      <CardContent className="p-2 text-xs">
        <p className="text-muted-foreground">Route: {bus.routeId}</p> {/* Consider showing route name */}
        <p className="text-base font-semibold">
          Speed: {bus.speed !== null ? `${bus.speed} km/h` : 'Calculating...'}
        </p>
        <p className="text-muted-foreground">
          Last update: {new Date(bus.lastUpdate).toLocaleTimeString()}
        </p>
      </CardContent>
    </div>
  );
}

// If used as a floating element like before (less likely with Leaflet standard practice):
// export function FloatingBusInfoTooltip({ bus, onClose, position }: { bus: Bus | null; onClose: () => void; position: { top: number; left: number } | null; }) {
//   if (!bus || !position) return null;

//   return (
//     <AnimatePresence>
//       {bus && position && (
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           exit={{ opacity: 0, scale: 0.9 }}
//           transition={{ duration: 0.2 }}
//           className="absolute z-20" // z-index needs to be higher than map
//           style={{ top: `${position.top}px`, left: `${position.left}px` }}
//         >
//           <Card className="w-64 shadow-xl bg-popover text-popover-foreground">
//             {/* Content from BusInfoTooltip can be used here */}
//             <BusInfoTooltip bus={bus} onClose={onClose}/>
//           </Card>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// }

