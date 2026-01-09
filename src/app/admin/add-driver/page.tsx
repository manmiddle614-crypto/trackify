// src/app/admin/add-driver/page.tsx
"use client";

import React, { useState } from 'react';
import { firestore } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function AddDriverPage() {
  const [driverUid, setDriverUid] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverUid) {
      toast({
        title: "Error",
        description: "Please enter a Driver UID.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Create a document in the 'drivers' collection with the UID as the document ID
      const driverDocRef = doc(firestore, "drivers", driverUid);
      
      // Set the data for the driver.
      // The security rule checks for `isAuthorized: true`.
      await setDoc(driverDocRef, {
        isAuthorized: true,
        createdAt: new Date(),
      });

      toast({
        title: "Success!",
        description: `Driver with UID ${driverUid} has been authorized.`,
        className: "bg-accent text-accent-foreground border-accent",
      });
      setDriverUid(''); // Clear the input field

    } catch (error) {
      console.error("Error adding driver:", error);
      toast({
        title: "Error Adding Driver",
        description: "Could not authorize the driver. Please check the console for more details.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl py-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Authorize a New Driver</CardTitle>
          <CardDescription>
            Enter a user's Firebase UID to add them to the list of authorized drivers.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Alert className="mb-6">
                <AlertTitle>How to find a User UID</AlertTitle>
                <AlertDescription>
                    <ol className="list-decimal list-inside space-y-1">
                        <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline">Firebase Console</a>.</li>
                        <li>Select your project: <strong>campus-cruiser-cc3bp</strong>.</li>
                        <li>Navigate to the <strong>Authentication</strong> section.</li>
                        <li>Find the user in the list and copy their <strong>User UID</strong>.</li>
                    </ol>
                </AlertDescription>
            </Alert>

          <form onSubmit={handleAddDriver} className="space-y-4">
            <div>
              <Label htmlFor="driver-uid">Driver's Firebase UID</Label>
              <Input
                id="driver-uid"
                type="text"
                value={driverUid}
                onChange={(e) => setDriverUid(e.target.value)}
                placeholder="Enter the UID copied from Firebase Authentication"
                disabled={isLoading}
              />
            </div>
            <Button type="submit" disabled={isLoading || !driverUid} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              {isLoading ? 'Authorizing...' : 'Authorize Driver'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
