
import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import 'leaflet/dist/leaflet.css'; // Import Leaflet CSS
import { Toaster } from "@/components/ui/toaster";
import { Button } from '@/components/ui/button';
import { Home, Users, Map as MapIcon, Settings } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Trackify',
  description: 'Real-time bus tracking for your campus',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <style>{`
          .leaflet-popup-content-wrapper {
            background-color: hsl(var(--popover));
            color: hsl(var(--popover-foreground));
            border-radius: var(--radius);
          }
          .leaflet-popup-tip {
            background-color: hsl(var(--popover));
          }
          .leaflet-tooltip {
            background-color: hsl(var(--popover));
            color: hsl(var(--popover-foreground));
            border-radius: var(--radius);
            border: 1px solid hsl(var(--border));
          }
          .leaflet-div-icon {
            background: transparent;
            border: none;
          }
        `}</style>
      </head>
      <body className="font-body antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
