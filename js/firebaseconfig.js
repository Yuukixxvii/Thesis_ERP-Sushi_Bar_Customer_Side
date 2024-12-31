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
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";

const firebaseConfig = {
  apiKey: "AIzaSyC8aGBl-v2aY9rP8VkTymQ39LIo2v1GEgI",
  authDomain: "thesisproject-3b822.firebaseapp.com",
  projectId: "thesisproject-3b822",
  storageBucket: "thesisproject-3b822.appspot.com",
  messagingSenderId: "959719444816",
  appId: "1:959719444816:web:99d10966d805994b91dc55",
  measurementId: "G-XCKHSVGV96",
};

// Retrieve environment variables from window.ENV
const RECAPTCHA_ENTERPRISE_KEY = window.ENV?.VITE_APPCHECK_FIREBASE_SECRET_KEY;
const NODE_ENV = window.ENV?.NODE_ENV;

const app = initializeApp(firebaseConfig);
let appCheck;
if (NODE_ENV === "development") {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}
if (typeof window !== "undefined" && RECAPTCHA_ENTERPRISE_KEY) {
  appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_ENTERPRISE_KEY),
    isTokenAutoRefreshEnabled: true,
  });
} else {
  console.error("ReCaptcha key is not available or environment is incorrect.");
}

const storage = getStorage();
const db = getFirestore();
const auth = getAuth();
const analytics = getAnalytics();
const recaptchaVerif = RecaptchaVerifier;

// start of logging events
logEvent(analytics, "page_view", {
  page_title: "Homepage",
  page_location: window.location.href,
  page_path: window.location.pathname,
});

// end of logging events

// Connect to Firebase local emulator (only enable this for development)
// connectAuthEmulator(auth, "http://localhost:9099");

export { storage, db, auth, recaptchaVerif, appCheck };
