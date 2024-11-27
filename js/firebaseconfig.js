// IMPORTS
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  RecaptchaVerifier,
  // connectAuthEmulator,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getAnalytics,
  logEvent,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyC8aGBl-v2aY9rP8VkTymQ39LIo2v1GEgI",
  authDomain: "thesisproject-3b822.firebaseapp.com",
  projectId: "thesisproject-3b822",
  storageBucket: "thesisproject-3b822.appspot.com",
  messagingSenderId: "959719444816",
  appId: "1:959719444816:web:99d10966d805994b91dc55",
  measurementId: "G-XCKHSVGV96",
};

initializeApp(firebaseConfig);
const storage = getStorage();
const db = getFirestore();
const auth = getAuth();
const analytics = getAnalytics();
const recaptchaVerif = RecaptchaVerifier;

logEvent(analytics, "page_view", {
  page_title: "Homepage",
  page_location: window.location.href,
  page_path: window.location.pathname,
});

// Connect to Firebase local emulator (only enable this for development)
// connectAuthEmulator(auth, "http://localhost:9099");

export { storage, db, auth, recaptchaVerif };
