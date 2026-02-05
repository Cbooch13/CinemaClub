// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD1UbmVWYfEV7RB7UnaOVU8dHrDhfoeuvA",
  authDomain: "cinema-club-bdcb4.firebaseapp.com",
  projectId: "cinema-club-bdcb4",
  storageBucket: "cinema-club-bdcb4.firebasestorage.app",
  messagingSenderId: "846671360046",
  appId: "1:846671360046:web:c2df4372c5dcf3bc54efbf",
  measurementId: "G-NFPPV5KXX2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
//export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export default app;

