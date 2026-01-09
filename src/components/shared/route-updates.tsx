"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MessageSquare, Clock } from "lucide-react";
import { firestore } from "@/lib/firebase";
import { collection, query, where, orderBy, onSnapshot, limit } from "firebase/firestore";
import type { RouteUpdate } from "@/lib/types";

interface RouteUpdatesProps {
  routeId: string | null;
}

export function RouteUpdates({ routeId }: RouteUpdatesProps) {
  const [updates, setUpdates] = useState<RouteUpdate[]>([]);

  useEffect(() => {
    if (!routeId) {
      setUpdates([]);
      return;
    }

    const updatesQuery = query(
      collection(firestore, 'updates'),
      where('routeId', '==', routeId)
    );

    const unsubscribe = onSnapshot(updatesQuery, (snapshot) => {
      const newUpdates: RouteUpdate[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newUpdates.push({
          id: doc.id,
          ...data
        } as RouteUpdate);
      });
      newUpdates.sort((a, b) => {
        const aTime = a.createdAt?.toMillis() || 0;
        const bTime = b.createdAt?.toMillis() || 0;
        return bTime - aTime;
      });
      setUpdates(newUpdates.slice(0, 1));
    }, (error) => {
      console.error('Firestore error:', error);
    });

    return () => unsubscribe();
  }, [routeId]);

  if (!routeId || updates.length === 0) {
    return null;
  }

  return (
    <Card className="shadow-lg border-0 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center">
          <MessageSquare className="mr-2 h-5 w-5" />
          Latest Driver Update
        </CardTitle>
      </CardHeader>
      <CardContent>
        {updates.map((update) => (
          <div key={update.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-blue-100 text-sm font-medium">Driver Message</span>
              <span className="text-blue-200 text-xs flex items-center">
                <Clock className="mr-1 h-3 w-3" />
                {typeof window !== 'undefined' && update.createdAt?.toDate ? update.createdAt.toDate().toLocaleTimeString() : '--:--'}
              </span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4 border border-white/30">
              <p className="text-white font-medium text-base">
                "{update.message}"
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}