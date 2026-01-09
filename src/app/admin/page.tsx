"use client";

import React, { useState, useEffect } from 'react';
import { firestore, auth } from '@/lib/firebase';
import { collection, getDocs, doc, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Trash2, Mail, Users, Shield, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Driver {
  uid: string;
  email?: string;
  isAuthorized: boolean;
  createdAt: any;
}

interface Complaint {
  id: string;
  message: string;
  createdAt: any;
  status: string;
}

const ADMIN_EMAILS = ['technonews57@gmail.com', 'ritugopaldhamanekar@gmail.com', 'vighneshnilajakar2@gmail.com','rohitsmane765@gmail.com'];

export default function AdminPanel() {
  const [mounted, setMounted] = useState(false);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [newDriverEmail, setNewDriverEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDrivers, setIsLoadingDrivers] = useState(true);
  const [isLoadingComplaints, setIsLoadingComplaints] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadDrivers = async () => {
    if (!mounted) return;
    
    try {
      const driversQuery = query(collection(firestore, 'drivers'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(driversQuery);
      const driversList: Driver[] = [];
      
      snapshot.forEach((doc) => {
        driversList.push({
          uid: doc.id,
          ...doc.data()
        } as Driver);
      });
      
      setDrivers(driversList);
    } catch (error) {
      console.error('Error loading drivers:', error);
      toast({
        title: "Connection Error",
        description: "Unable to connect to Firebase. Check your internet connection.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDrivers(false);
    }
  };

  const loadComplaints = async () => {
    if (!mounted) return;
    
    try {
      const complaintsQuery = query(collection(firestore, 'complaints'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(complaintsQuery);
      const complaintsList: Complaint[] = [];
      
      snapshot.forEach((doc) => {
        complaintsList.push({
          id: doc.id,
          ...doc.data()
        } as Complaint);
      });
      
      setComplaints(complaintsList);
    } catch (error) {
      console.error('Error loading complaints:', error);
    } finally {
      setIsLoadingComplaints(false);
    }
  };

  useEffect(() => {
    if (!mounted) return;
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user && user.email && ADMIN_EMAILS.includes(user.email)) {
        setIsAuthorized(true);
        loadDrivers();
        loadComplaints();
      } else {
        setIsAuthorized(false);
      }
    });
    return () => unsubscribe();
  }, [mounted]);

  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        return; // User cancelled, don't show error
      }
      console.error('Sign-in error:', error);
      toast({
        title: "Sign-in Error",
        description: "Failed to sign in. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 flex items-center justify-center py-8">
        <div className="max-w-md w-full mx-4">
          <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800">
                Admin Access Required
              </CardTitle>
              <CardDescription className="text-gray-600">
                Please sign in to access the admin panel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleSignIn} 
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold py-3 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Sign In with Google
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center py-8">
        <div className="max-w-md w-full mx-4">
          <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800">
                Access Denied
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive" className="border-0 bg-red-50">
                <AlertTitle>Unauthorized Access</AlertTitle>
                <AlertDescription>
                  Your email ({currentUser.email}) is not authorized to access the admin panel.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriverEmail.trim()) {
      toast({
        title: "Error",
        description: "Please enter a driver email.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Use email as document ID (replace @ and . with underscores)
      const docId = newDriverEmail.replace(/[@.]/g, '_');
      const driverDocRef = doc(firestore, "drivers", docId);
      
      await setDoc(driverDocRef, {
        email: newDriverEmail.trim(),
        isAuthorized: true,
        createdAt: new Date(),
      });

      toast({
        title: "Success!",
        description: `Driver ${newDriverEmail} has been authorized.`,
        className: "bg-accent text-accent-foreground border-accent",
      });
      
      setNewDriverEmail('');
      loadDrivers(); // Refresh the list
    } catch (error) {
      console.error("Error adding driver:", error);
      toast({
        title: "Error Adding Driver",
        description: "Could not authorize the driver. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveDriver = async (uid: string, email?: string) => {
    try {
      await deleteDoc(doc(firestore, "drivers", uid));
      toast({
        title: "Driver Removed",
        description: `${email || uid} has been removed from authorized drivers.`,
      });
      loadDrivers(); // Refresh the list
    } catch (error) {
      console.error("Error removing driver:", error);
      toast({
        title: "Error",
        description: "Failed to remove driver. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteComplaint = async (complaintId: string) => {
    try {
      await deleteDoc(doc(firestore, "complaints", complaintId));
      toast({
        title: "Complaint Deleted",
        description: "The complaint has been successfully deleted.",
      });
      loadComplaints(); // Refresh the list
    } catch (error) {
      console.error("Error deleting complaint:", error);
      toast({
        title: "Error",
        description: "Failed to delete complaint. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <div className="container mx-auto max-w-4xl py-8 space-y-6">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-amber-600 hover:text-amber-800 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </div>
        
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Admin Dashboard</h1>
          <p className="text-xl text-gray-600">Manage your Trackify system</p>
        </div>
        
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl flex items-center">
              <Users className="mr-3 h-6 w-6" />
              Driver Management Panel
            </CardTitle>
            <CardDescription className="text-amber-100">
              Manage authorized drivers for the Trackify system.
            </CardDescription>
          </CardHeader>
        <CardContent>
          <form onSubmit={handleAddDriver} className="space-y-4">
            <div>
              <Label htmlFor="driver-email">Driver Email Address</Label>
              <Input
                id="driver-email"
                type="email"
                value={newDriverEmail}
                onChange={(e) => setNewDriverEmail(e.target.value)}
                placeholder="Enter driver's email address"
                disabled={isLoading}
              />
            </div>
            <Button type="submit" disabled={isLoading || !newDriverEmail.trim()}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="mr-2 h-4 w-4" />
              )}
              {isLoading ? 'Adding...' : 'Add Driver'}
            </Button>
          </form>
        </CardContent>
      </Card>

        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center">
              <Shield className="mr-3 h-5 w-5" />
              Complaints
            </CardTitle>
            <CardDescription className="text-red-100">
              View and manage user complaints ({complaints.length} total)
            </CardDescription>
          </CardHeader>
        <CardContent>
          {isLoadingComplaints ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Loading complaints...
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No complaints submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((complaint) => (
                <div
                  key={complaint.id}
                  className="p-4 border rounded-lg bg-gradient-to-r from-red-50 to-pink-50 hover:from-red-100 hover:to-pink-100 transition-all duration-300 shadow-sm hover:shadow-md"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs text-gray-500">
                      {complaint.createdAt?.toDate ? complaint.createdAt.toDate().toLocaleDateString() : 'Unknown'}
                    </span>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteComplaint(complaint.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-gray-700">{complaint.message}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-xl flex items-center">
              <Shield className="mr-3 h-5 w-5" />
              Authorized Drivers
            </CardTitle>
            <CardDescription className="text-blue-100">
              Current list of authorized drivers ({drivers.length} total)
            </CardDescription>
          </CardHeader>
        <CardContent>
          {isLoadingDrivers ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Loading drivers...
            </div>
          ) : drivers.length === 0 ? (
            <Alert>
              <AlertDescription>
                No authorized drivers found. Add drivers using the form above.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-3">
              {drivers.map((driver) => (
                <div
                  key={driver.uid}
                  className="flex items-center justify-between p-4 border rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{driver.email || driver.uid}</p>
                      <p className="text-sm text-muted-foreground">
                        Added: {typeof window !== 'undefined' && driver.createdAt?.toDate ? driver.createdAt.toDate().toLocaleDateString() : 'Unknown'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleRemoveDriver(driver.uid, driver.email)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}