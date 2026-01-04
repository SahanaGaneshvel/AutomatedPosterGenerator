// lib/firebaseClient.ts
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
let firebaseApp: FirebaseApp;
if (getApps().length === 0) {
  firebaseApp = initializeApp(firebaseConfig);
} else {
  firebaseApp = getApps()[0];
}

// Initialize Firebase Authentication and get a reference to the service
export const auth: Auth = getAuth(firebaseApp);

// Google Sign In function
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    
    // Get the ID token to send to backend
    const idToken = await user.getIdToken();
    
    // Store token or send to backend API for verification
    // For now, we'll just log it - you can implement API call here
    console.log("User signed in:", user.email);
    console.log("ID Token:", idToken);
    
    // TODO: Send token to your backend API for verification
    // Example:
    // await fetch('/api/auth/verify', {
    //   method: 'POST',
    //   headers: { 'Authorization': `Bearer ${idToken}` }
    // });
    
    return { user, idToken };
  } catch (error: any) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};

// Email/Password Sign In function
export const signInWithEmail = async (email: string, password: string) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    const user = result.user;
    
    // Get the ID token to send to backend
    const idToken = await user.getIdToken();
    
    console.log("User signed in:", user.email);
    console.log("ID Token:", idToken);
    
    return { user, idToken };
  } catch (error: any) {
    console.error("Error signing in with email:", error);
    throw error;
  }
};

// Email/Password Sign Up function
export const signUpWithEmail = async (email: string, password: string) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;
    
    // Get the ID token to send to backend
    const idToken = await user.getIdToken();
    
    console.log("User signed up:", user.email);
    console.log("ID Token:", idToken);
    
    return { user, idToken };
  } catch (error: any) {
    console.error("Error signing up with email:", error);
    throw error;
  }
};

export default firebaseApp;

