
// src/lib/firebase.ts
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBAKiwes35xgjehnCSHTcBcV50a8UhABKo",
  authDomain: "campus-cruiser-cc3bp.firebaseapp.com",
  projectId: "campus-cruiser-cc3bp",
  storageBucket: "campus-cruiser-cc3bp.appspot.com", // Note: I'm assuming .appspot.com for consistency if not provided as .firebasestorage.app
  messagingSenderId: "90406240079",
  appId: "1:90406240079:web:c915162978b868fa630f3a"
  // measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID // Optional
};

// Validate essential configuration
if (!firebaseConfig.apiKey) {
  throw new Error(
    "Missing Firebase API Key in firebaseConfig. " +
    "This value should be directly in src/lib/firebase.ts."
  );
}
if (!firebaseConfig.projectId) {
  throw new Error(
    "Missing Firebase Project ID in firebaseConfig. " +
    "This value should be directly in src/lib/firebase.ts."
  );
}

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);
const firestore = getFirestore(app);

export { app, auth, firestore };
