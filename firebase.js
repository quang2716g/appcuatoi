import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { 
  getFirestore, 
  collection, 
  addDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// Config chuẩn (lấy trong Firebase Console → Project settings)
const firebaseConfig = {
  apiKey: "AIzaSyBd2xpHvbCCQNkPaEi_F7q57ICcrzpHNSY",
  authDomain: "quang-ab55d.firebaseapp.com",
  projectId: "quang-ab55d",
  storageBucket: "quang-ab55d.firebasestorage.app",
  messagingSenderId: "401762121920",
  appId: "1:401762121920:web:bb0c3effcaf2ef07e65525",
  measurementId: "G-PXD11EW427"
};

// Init
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Export
export { auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, collection, addDoc };