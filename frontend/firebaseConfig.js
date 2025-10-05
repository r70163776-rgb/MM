import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCcyK3JpAZTBiSfrQIf4ApOlGlb2vln0xA",
  authDomain: "studio-6320006868-e2398.firebaseapp.com",
  projectId: "studio-6320006868-e2398",
  storageBucket: "studio-6320006868-e2398.firebasestorage.app",
  messagingSenderId: "1049320939828",
  appId: "1:1049320939828:web:c00e0f3d3c32aee9160561"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
