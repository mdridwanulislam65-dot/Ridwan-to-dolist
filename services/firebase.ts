// services/firebase.ts

// To enable Real-time Sync across devices (Computer <-> Mobile):
// 1. Go to console.firebase.google.com
// 2. Create a new project (free).
// 3. Create a Realtime Database (start in Test Mode).
// 4. Copy your Project Settings > General > SDK Setup/Config object below.

const firebaseConfig = {
  apiKey: "AIzaSyDO4YonHOaI0dmCLDULEFin5e0HbJ-vtmc",
  authDomain: "my-todo-app-86d84.firebaseapp.com",
  projectId: "my-todo-app-86d84",
  storageBucket: "my-todo-app-86d84.firebasestorage.app",
  messagingSenderId: "439548803417",
  appId: "1:439548803417:web:b8c9dff89d2241a9d73448",
  measurementId: "G-VPJFQDCKNB",
  // Inferred Database URL for Realtime Database based on project ID
  databaseURL: "https://my-todo-app-86d84-default-rtdb.firebaseio.com"
};

let db: any = null;

if (typeof window !== 'undefined' && (window as any).firebase) {
  try {
    const firebase = (window as any).firebase;
    // Only initialize if we have a config
    if (firebaseConfig.apiKey && firebaseConfig.databaseURL) {
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      db = firebase.database();
      console.log("Firebase initialized successfully with Realtime Database");
    } else {
      console.log("Firebase config missing. Running in LocalStorage mode.");
    }
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
}

export { db };