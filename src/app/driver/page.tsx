
// src/app/driver/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth, firestore } from '@/lib/firebase'; // Assuming firebase is initialized in @/lib/firebase
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Import Firestore functions
import { DriverPanel } from '@/components/driver/driver-panel';
import { mockRoutes, mockBuses } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Loader2, Bus, Shield } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';

// Function to check driver authorization against Firestore
async function checkDriverAuthorization(user: User | null): Promise<boolean> {
  if (!user || !user.email) return false;

  console.log("Checking authorization for user:", user.uid, user.email);

  try {
    // Check by email (converted to document ID format)
    const emailDocId = user.email.replace(/[@.]/g, '_');
    const driverDocRef = doc(firestore, "drivers", emailDocId);
    const driverDocSnap = await getDoc(driverDocRef);

    if (driverDocSnap.exists() && driverDocSnap.data().isAuthorized) {
      console.log("User is authorized as a driver.");
      return true;
    }

    // Fallback: check by UID for existing drivers
    const uidDocRef = doc(firestore, "drivers", user.uid);
    const uidDocSnap = await getDoc(uidDocRef);
    
    if (uidDocSnap.exists()) {
      console.log("User is authorized as a driver (by UID).");
      return true;
    }

    console.log("User is NOT an authorized driver.");
    return false;
  } catch (error) {
    console.error("Error checking driver authorization:", error);
    return false;
  }
}


export default function DriverPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setIsLoading(true);
      if (user) {
        setCurrentUser(user);
        const authorized = await checkDriverAuthorization(user);
        setIsAuthorized(authorized);
        // Redirection or specific UI for unauthorized users will be handled in the render logic
      } else {
        setCurrentUser(null);
        setIsAuthorized(false);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []); // Removed router from dependency array as it's stable

  const handleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle setting the user and re-checking authorization.
    } catch (error: any) {
      console.error("Error during sign-in:", error);
      if (error.code === 'auth/popup-closed-by-user') {
        toast({
            title: "Sign-in Cancelled",
            description: "You closed the sign-in window. Please try again when you're ready.",
        });
      } else {
        toast({
            title: "Authentication Error",
            description: `Sign-in failed: ${error.message || "Unknown error"}`,
            variant: "destructive"
        });
      }
      setIsLoading(false); // Ensure loading stops if sign-in fails before onAuthStateChanged triggers
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col items-center justify-center py-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-2xl">
          <Loader2 className="h-12 w-12 animate-spin text-emerald-600 mx-auto" />
          <p className="mt-4 text-gray-600 text-center">Loading driver session...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col items-center justify-center py-8">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-2xl text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Bus className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Driver Portal</h1>
            <p className="text-gray-600 mb-6">Please sign in to start tracking your route</p>
            <Button 
              onClick={handleSignIn} 
              size="lg" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
              Sign In with Google
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
     return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex flex-col items-center justify-center py-8">
        <div className="max-w-lg w-full mx-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="h-8 w-8 text-red-600" />
            </div>
            <Alert variant="destructive" className="border-0 bg-red-50">
              <AlertTitle className="text-lg">Access Denied</AlertTitle>
              <AlertDescription className="text-base mt-2">
                You are not authorized to view the driver panel. Please contact your administrator.
              </AlertDescription>
            </Alert>
            <Button 
              onClick={() => router.push('/student')} 
              variant="outline"
              className="mt-6 border-2 border-gray-300 hover:border-blue-500 hover:text-blue-600"
            >
              Go to Student View
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        <DriverPanel routes={mockRoutes} initialBuses={mockBuses} user={currentUser} />
      </div>
    </div>
  );
}
