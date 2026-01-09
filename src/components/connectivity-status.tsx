"use client";

import { WifiOff, Wifi } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AnimatePresence, motion } from 'framer-motion';

interface ConnectivityStatusProps {
  isOnline: boolean;
}

export function ConnectivityStatus({ isOnline }: ConnectivityStatusProps) {
  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="my-4"
        >
          <Alert variant="destructive" className="bg-destructive/10 border-destructive/30">
            <WifiOff className="h-5 w-5 text-destructive" />
            <AlertTitle className="font-headline text-destructive">Poor Connectivity</AlertTitle>
            <AlertDescription className="text-destructive/80">
              Bus locations may not be up-to-date. Displaying last known positions.
            </AlertDescription>
          </Alert>
        </motion.div>
      )}
      {isOnline && (
         <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="my-4"
        >
          <Alert variant="default" className="bg-accent/10 border-accent/30 text-accent-foreground">
            <Wifi className="h-5 w-5 text-accent-foreground" />
            <AlertTitle className="font-headline">Connected</AlertTitle>
            <AlertDescription>
              Real-time bus tracking is active.
            </AlertDescription>
          </Alert>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
