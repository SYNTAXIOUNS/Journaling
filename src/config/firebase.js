import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // Added for Firebase Storage

const firebaseConfig = {
    apiKey: "AIzaSyDwlmM-7INxVXdurYuj5jSPPqP4raFxPVI",
    authDomain: "glowly-23c47.firebaseapp.com",
    projectId: "glowly-23c47",
    storageBucket: "glowly-23c47.firebasestorage.app",
    messagingSenderId: "572628650201",
    appId: "1:572628650201:web:32427fdd683ae7f97b16c8",
    measurementId: "G-F8S55XQLV9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app); // Optional, good for tracking

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

export default app;
