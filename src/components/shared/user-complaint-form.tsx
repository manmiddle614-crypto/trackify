"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

import { MessageSquare, Send } from 'lucide-react';
import { firestore } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export function UserComplaintForm() {
  const [complaint, setComplaint] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (complaint.trim()) {
      setIsLoading(true);
      try {
        await addDoc(collection(firestore, 'complaints'), {
          message: complaint.trim(),
          createdAt: new Date(),
          status: 'pending'
        });
        setIsSubmitted(true);
        setComplaint('');
        setTimeout(() => setIsSubmitted(false), 3000);
      } catch (error) {
        console.error('Error submitting complaint:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
      <CardHeader className="text-center pb-4">
        <div className="mx-auto w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center mb-3">
          <MessageSquare className="h-6 w-6 text-white" />
        </div>
        <CardTitle className="text-xl font-bold text-gray-800">Submit Complaint</CardTitle>
      </CardHeader>
      <CardContent>
        {isSubmitted ? (
          <div className="text-center py-4">
            <div className="text-green-600 font-medium">Complaint submitted successfully!</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              placeholder="Describe your issue or complaint..."
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              className="min-h-[100px] resize-none"
              required
            />
            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700"
            >
              <Send className="h-4 w-4 mr-2" />
              {isLoading ? 'Submitting...' : 'Submit Complaint'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}