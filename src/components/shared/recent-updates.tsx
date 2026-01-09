"use client";

import { useState, useEffect } from 'react';
import { firestore } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function RecentUpdates() {
  const { toast } = useToast();
  const [lastUpdateTime, setLastUpdateTime] = useState<number>(Date.now());

  useEffect(() => {
    const updatesQuery = query(
      collection(firestore, 'updates'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(updatesQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          const updateTime = data.createdAt?.toMillis() || 0;
          if (updateTime > lastUpdateTime) {
            toast({
              title: "Route Update",
              description: data.message,
              duration: 5000,
            });
          }
        }
      });
    });

    return () => unsubscribe();
  }, [toast, lastUpdateTime]);

  return null;
}