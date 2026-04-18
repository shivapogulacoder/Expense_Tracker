import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBRplvVDUqYgLVgCTu1ohMAhZpuO0m2beM",
  authDomain: "my-expense-tracker-71324.firebaseapp.com",
  projectId: "my-expense-tracker-71324",
  storageBucket: "my-expense-tracker-71324.firebasestorage.app",
  messagingSenderId: "371913507025",
  appId: "1:371913507025:web:b818fad324bffa76e305f0"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
