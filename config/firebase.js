// config/firebase.js

import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDvdnu8ZS0FrB1pJsmBNqDL16-SQv5mHGc",
  authDomain: "sudantunes-55e37.firebaseapp.com",
  projectId: "sudantunes-55e37",
  storageBucket: "sudantunes-55e37.appspot.com",
  messagingSenderId: "161224604460",
  appId: "1:161224604460:web:afbbc322e383c178674a89",
  measurementId: "G-QB4ZLNCVKL",
  databaseURL: "https://sudantunes-55e37-default-rtdb.firebaseio.com/",
};

// Initialize Firebase app (only if not already initialized)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const rtdb = getDatabase(app);

export { app, auth, db, rtdb, storage };

