
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Bus, Shield, MapPin, Clock, Wifi, CheckCircle } from 'lucide-react';
import { Chatbot } from '@/components/chatbot/chatbot';
import { UserComplaintForm } from '@/components/shared/user-complaint-form';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 relative overflow-hidden">
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        <div className="text-center mb-12 max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Trackify
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-6 leading-relaxed">
            Never miss your college bus again — track it live, reach on time, every time.
          </p>
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="flex items-center gap-2 bg-green-500/20 backdrop-blur-sm rounded-full px-4 py-2 border border-green-400/30">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-100 font-medium">System Online</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
          <Card className="group relative overflow-hidden bg-white/95 backdrop-blur-sm border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50"></div>
            <CardHeader className="relative text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800 mb-2">Student</CardTitle>
              <CardDescription className="text-gray-600 text-base">
                Track your bus in real-time
              </CardDescription>
            </CardHeader>
            <CardContent className="relative space-y-4">
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 text-blue-500" />
                  <span>Live location</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Clock className="h-4 w-4 text-blue-500" />
                  <span>Arrival estimates</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Wifi className="h-4 w-4 text-blue-500" />
                  <span>Route updates</span>
                </div>
              </div>
              <Link href="/student" className="block">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                  Enter as Student
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden bg-white/95 backdrop-blur-sm border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50 opacity-50"></div>
            <CardHeader className="relative text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Bus className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800 mb-2">Driver</CardTitle>
              <CardDescription className="text-gray-600 text-base">
                Manage your route and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="relative space-y-4">
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>Start/stop tracking</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Wifi className="h-4 w-4 text-emerald-500" />
                  <span>Update status</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Users className="h-4 w-4 text-emerald-500" />
                  <span>Live sharing</span>
                </div>
              </div>
              <Link href="/driver" className="block">
                <Button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                  Enter as Driver
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden bg-white/95 backdrop-blur-sm border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:-translate-y-2">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-50 to-orange-50 opacity-50"></div>
            <CardHeader className="relative text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800 mb-2">Admin</CardTitle>
              <CardDescription className="text-gray-600 text-base">
                Monitor and manage the system
              </CardDescription>
            </CardHeader>
            <CardContent className="relative space-y-4">
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 text-amber-500" />
                  <span>Manage routes</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Bus className="h-4 w-4 text-amber-500" />
                  <span>Monitor buses</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Shield className="h-4 w-4 text-amber-500" />
                  <span>System control</span>
                </div>
              </div>
              <Link href="/admin" className="block">
                <Button className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                  Enter as Admin
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 w-full max-w-6xl">
          <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl">
            <CardHeader className="text-center py-8">
              <CardTitle className="text-3xl font-bold text-gray-800 mb-2">Available Routes</CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center">
                    <Bus className="h-6 w-6 text-blue-600 mr-3" />
                    <span className="font-semibold text-gray-800">CBT → Polytechnic College</span>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center">
                    <Bus className="h-6 w-6 text-green-600 mr-3" />
                    <span className="font-semibold text-gray-800">Vadagaon → Polytechnic College</span>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center">
                    <Bus className="h-6 w-6 text-purple-600 mr-3" />
                    <span className="font-semibold text-gray-800">Polytechnic College → MMEC</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl w-full">
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">24/7</div>
            <div className="text-blue-100">Real-time Tracking</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">95.8%</div>
            <div className="text-blue-100">Accurate Location</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white mb-2">∞</div>
            <div className="text-blue-100">Peace of Mind</div>
          </div>
          <div className="md:col-span-1">
            <UserComplaintForm />
          </div>
        </div>
      </div>
      <Chatbot />
    </div>
  );
}
