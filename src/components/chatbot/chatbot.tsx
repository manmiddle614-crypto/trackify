"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageCircle, Send, X, Bot, User, Mic, Copy, Bookmark, ThumbsUp, ThumbsDown, Moon, Sun, Trash2, Minimize2, Maximize2, Volume2 } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  rating?: 'up' | 'down';
  bookmarked?: boolean;
}

interface UserPreferences {
  name?: string;
  favoriteRoutes: string[];
  darkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  soundEnabled: boolean;
}

const busResponses = {
  greeting: [
    "Hi! I'm Trackify Bot 🚌 How can I help you today?",
    "Hello! Welcome to Trackify! What bus information do you need?"
  ],
  routes: [
    "🚍 **Available Routes:**\n\n🔵 **CBT → Polytechnic College**\n   • Stops: CBT, Main Gate, Library, Polytechnic\n   • Duration: ~25 minutes\n\n🟢 **Vadagaon → Polytechnic College**\n   • Stops: Vadagaon, Market, College Road, Polytechnic\n   • Duration: ~30 minutes\n\n🟡 **Polytechnic College → MMEC**\n   • Stops: Polytechnic, Highway, MMEC Campus\n   • Duration: ~20 minutes\n\nNeed details about a specific route?"
  ],
  timing: [
    "⏰ **Bus Timings:**\n\n🌅 **Morning Service:**\n   • First Bus: 7:00 AM\n   • Last Bus: 9:30 AM\n   • Frequency: Every 15 minutes\n\n🌆 **Evening Service:**\n   • First Bus: 4:00 PM\n   • Last Bus: 6:30 PM\n   • Frequency: Every 20 minutes\n\n💡 **Tip:** Use live tracking for exact arrival times!"
  ],
  location: [
    "📍 **Track Your Bus:**\n\n1️⃣ Go to Student Dashboard\n2️⃣ Select your route\n3️⃣ Click 'View Full Map'\n4️⃣ See live bus positions!\n\n🔔 **Pro Tip:** Enable sound notifications to get alerts when your bus arrives at stops!"
  ],
  delay: [
    "⚠️ **Bus Delayed? Here's what to do:**\n\n🗺️ Check live map for current location\n📢 Look for driver updates in the app\n🔄 Consider alternative routes\n⏱️ Check estimated arrival time\n\n💬 **Need immediate help?** Contact our support team!"
  ],
  stops: [
    "🚏 **Major Bus Stops:**\n\n📍 **CBT Campus** - Main pickup point\n📍 **Main Gate** - College entrance\n📍 **Library** - Academic block area\n📍 **Vadagaon** - Residential area\n📍 **Market** - Shopping district\n📍 **MMEC Campus** - Engineering college\n\nWhich stop are you looking for?"
  ],
  emergency: [
    "🚨 **Emergency Contacts:**\n\n📞 **Transport Office:** +91-XXXX-XXXX\n📞 **Campus Security:** +91-XXXX-XXXX\n📧 **Email Support:** transport@college.edu\n\n⚡ **For immediate assistance, call transport office directly!**"
  ],
  help: [
    "🤖 **I can help you with:**\n\n🚌 Bus routes & schedules\n📍 Live bus tracking\n⏰ Timing information\n🚏 Stop locations\n⚠️ Delay updates\n📞 Emergency contacts\n\n💬 Just type your question or use the quick buttons below!"
  ],
  default: [
    "🤔 I didn't quite understand that. Try asking about:\n\n• 'Show routes' - View all bus routes\n• 'Bus timings' - Check schedules\n• 'Track bus' - Live location help\n• 'Bus stops' - Stop information\n• 'Emergency' - Contact details\n\nOr use the quick buttons below! 👇"
  ]
};

const quickActions = [
  { text: "🚌 Show Routes", action: "routes" },
  { text: "⏰ Timings", action: "timing" },
  { text: "📍 Track Bus", action: "location" },
  { text: "🚏 Bus Stops", action: "stops" },
  { text: "📞 Emergency", action: "emergency" }
];

function getBotResponse(userMessage: string): string {
  const message = userMessage.toLowerCase();
  
  // Greetings
  if (message.includes('hi') || message.includes('hello') || message.includes('hey') || message.includes('start')) {
    return busResponses.greeting[Math.floor(Math.random() * busResponses.greeting.length)];
  }
  
  // Routes
  if (message.includes('route') || message.includes('routes') || message === 'routes') {
    return busResponses.routes[0];
  }
  
  // Timings
  if (message.includes('time') || message.includes('timing') || message.includes('schedule') || message === 'timing') {
    return busResponses.timing[0];
  }
  
  // Location/Tracking
  if (message.includes('location') || message.includes('where') || message.includes('track') || message === 'location') {
    return busResponses.location[0];
  }
  
  // Delays
  if (message.includes('delay') || message.includes('late') || message.includes('stuck')) {
    return busResponses.delay[0];
  }
  
  // Bus stops
  if (message.includes('stop') || message.includes('stops') || message === 'stops') {
    return busResponses.stops[0];
  }
  
  // Emergency
  if (message.includes('emergency') || message.includes('contact') || message.includes('phone') || message === 'emergency') {
    return busResponses.emergency[0];
  }
  
  // Help
  if (message.includes('help') || message.includes('support')) {
    return busResponses.help[0];
  }
  
  // Specific route queries
  if (message.includes('cbt')) {
    return "🔵 **CBT → Polytechnic Route:**\n\n📍 Stops: CBT → Main Gate → Library → Polytechnic\n⏰ Frequency: Every 15 minutes\n🕐 First bus: 7:00 AM | Last bus: 6:30 PM\n\nNeed live tracking? Go to Student Dashboard!";
  }
  
  if (message.includes('vadagaon')) {
    return "🟢 **Vadagaon → Polytechnic Route:**\n\n📍 Stops: Vadagaon → Market → College Road → Polytechnic\n⏰ Frequency: Every 20 minutes\n🕐 First bus: 7:15 AM | Last bus: 6:15 PM\n\nCheck the live map for current bus location!";
  }
  
  if (message.includes('mmec')) {
    return "🟡 **Polytechnic → MMEC Route:**\n\n📍 Stops: Polytechnic → Highway → MMEC Campus\n⏰ Frequency: Every 25 minutes\n🕐 First bus: 7:30 AM | Last bus: 6:00 PM\n\nUse the tracking feature for real-time updates!";
  }
  
  return busResponses.default[0];
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [userPrefs, setUserPrefs] = useState<UserPreferences>({
    favoriteRoutes: [],
    darkMode: false,
    fontSize: 'medium',
    soundEnabled: true
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    // Load user preferences from localStorage
    const saved = localStorage.getItem('trackify-chat-prefs');
    if (saved) {
      setUserPrefs(JSON.parse(saved));
    }
    
    // Initialize with personalized greeting
    const greeting = userPrefs.name 
      ? `Hi ${userPrefs.name}! 👋 I'm Trackify Bot. How can I help you today?`
      : "Hi! I'm Trackify Bot 🚌 How can I help you today?";
      
    setMessages([{
      id: '1',
      text: greeting,
      isBot: true,
      timestamp: new Date()
    }]);
  }, []);
  
  useEffect(() => {
    // Save preferences to localStorage
    localStorage.setItem('trackify-chat-prefs', JSON.stringify(userPrefs));
  }, [userPrefs]);
  
  useEffect(() => {
    // Auto-scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleQuickAction = (action: string) => {
    const response = getBotResponse(action);
    addBotMessage(response);
    setShowQuickActions(false);
  };
  
  const addBotMessage = (text: string) => {
    setIsTyping(true);
    setTimeout(() => {
      const botMessage: Message = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text,
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
      
      if (userPrefs.soundEnabled) {
        playNotificationSound();
      }
    }, 1000);
  };
  
  const playNotificationSound = () => {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
    audio.volume = 0.2;
    audio.play().catch(() => {});
  };
  
  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
      };
      
      recognition.start();
    }
  };
  
  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };
  
  const bookmarkMessage = (messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, bookmarked: !msg.bookmarked } : msg
    ));
  };
  
  const rateMessage = (messageId: string, rating: 'up' | 'down') => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, rating } : msg
    ));
  };
  
  const clearChat = () => {
    setMessages([{
      id: '1',
      text: "Chat cleared! How can I help you?",
      isBot: true,
      timestamp: new Date()
    }]);
    setShowQuickActions(true);
  };
  
  const getSuggestions = (input: string) => {
    const commonQueries = [
      'bus routes', 'timings', 'track bus', 'bus stops', 'emergency contact',
      'CBT route', 'Vadagaon route', 'MMEC route', 'next bus', 'bus delay'
    ];
    return commonQueries.filter(query => 
      query.toLowerCase().includes(input.toLowerCase())
    ).slice(0, 3);
  };

  const sendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: `${Date.now()}-user`,
      text: inputMessage,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Add to search history
    setSearchHistory(prev => [inputMessage, ...prev.slice(0, 9)]);
    
    // Get bot response
    const response = getBotResponse(inputMessage);
    addBotMessage(response);
    
    setInputMessage('');
    setSuggestions([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputMessage(value);
    
    if (value.length > 1) {
      setSuggestions(getSuggestions(value));
    } else {
      setSuggestions([]);
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 animate-pulse"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${isMinimized ? 'w-64' : 'w-80'}`}>
      <Card className={`shadow-2xl border-0 transition-all duration-300 ${
        userPrefs.darkMode 
          ? 'bg-gray-900/95 text-white' 
          : 'bg-white/95'
      } backdrop-blur-sm`}>
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg p-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center">
              <Bot className="mr-2 h-4 w-4" />
              Trackify Bot
              <div className="ml-2 flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="ml-1 text-xs">Online</span>
              </div>
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setUserPrefs(prev => ({ ...prev, darkMode: !prev.darkMode }))}
                className="text-white hover:bg-white/20 p-1"
              >
                {userPrefs.darkMode ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setUserPrefs(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
                className="text-white hover:bg-white/20 p-1"
              >
                <Volume2 className={`h-3 w-3 ${!userPrefs.soundEnabled && 'opacity-50'}`} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearChat}
                className="text-white hover:bg-white/20 p-1"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-white hover:bg-white/20 p-1"
              >
                {isMinimized ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 p-1"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        {!isMinimized && (
          <CardContent className="p-0">
            <div className={`h-64 overflow-y-auto p-3 space-y-2 ${
              userPrefs.darkMode ? 'bg-gray-800' : 'bg-gray-50'
            }`}>
              {messages.map((message) => (
                <div key={message.id}>
                  <div className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] p-2 rounded-lg group relative ${
                      message.isBot
                        ? userPrefs.darkMode 
                          ? 'bg-gray-700 text-white border border-gray-600'
                          : 'bg-white text-gray-800 border border-gray-200 shadow-sm'
                        : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md'
                    }`}>
                      <div className="flex items-start gap-2">
                        {message.isBot ? (
                          <Bot className="h-3 w-3 mt-0.5 flex-shrink-0 text-blue-500" />
                        ) : (
                          <User className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className={`text-xs leading-relaxed whitespace-pre-line ${
                            userPrefs.fontSize === 'small' ? 'text-xs' :
                            userPrefs.fontSize === 'large' ? 'text-sm' : 'text-xs'
                          }`}>{message.text}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs opacity-60">
                              {message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                            {message.isBot && (
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyMessage(message.text)}
                                  className="h-5 w-5 p-0"
                                >
                                  <Copy className="h-2 w-2" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => bookmarkMessage(message.id)}
                                  className="h-5 w-5 p-0"
                                >
                                  <Bookmark className={`h-2 w-2 ${message.bookmarked ? 'fill-current' : ''}`} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => rateMessage(message.id, 'up')}
                                  className="h-5 w-5 p-0"
                                >
                                  <ThumbsUp className={`h-2 w-2 ${message.rating === 'up' ? 'fill-current text-green-500' : ''}`} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => rateMessage(message.id, 'down')}
                                  className="h-5 w-5 p-0"
                                >
                                  <ThumbsDown className={`h-2 w-2 ${message.rating === 'down' ? 'fill-current text-red-500' : ''}`} />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className={`p-2 rounded-lg ${
                    userPrefs.darkMode ? 'bg-gray-700' : 'bg-white border'
                  }`}>
                    <div className="flex items-center gap-1">
                      <Bot className="h-3 w-3 text-blue-500" />
                      <div className="flex gap-1">
                        <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce"></div>
                        <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {showQuickActions && messages.length === 1 && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 text-center">Quick Actions:</p>
                  <div className="grid grid-cols-2 gap-1">
                    {quickActions.map((action, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAction(action.action)}
                        className="text-xs h-6 bg-white hover:bg-blue-50 border-blue-200 text-blue-700"
                      >
                        {action.text}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            {suggestions.length > 0 && (
              <div className="px-3 py-1 border-t">
                <div className="flex gap-1 flex-wrap">
                  {suggestions.map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      onClick={() => setInputMessage(suggestion)}
                      className="text-xs h-5 px-2 text-blue-600 hover:bg-blue-50"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="p-3 border-t">
              <div className="flex gap-1">
                <Input
                  ref={inputRef}
                  value={inputMessage}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about bus routes, timings..."
                  className="flex-1 text-xs h-8"
                />
                <Button
                  onClick={startVoiceInput}
                  size="sm"
                  variant="outline"
                  className={`h-8 w-8 p-0 ${isListening ? 'bg-red-100 border-red-300' : ''}`}
                >
                  <Mic className={`h-3 w-3 ${isListening ? 'text-red-500' : ''}`} />
                </Button>
                <Button
                  onClick={sendMessage}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 h-8 w-8 p-0"
                >
                  <Send className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}