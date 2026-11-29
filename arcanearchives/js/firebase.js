import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import * as authLib from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { firebaseConfig } from "../firebase-config.js";

export const configured = !Object.values(firebaseConfig).some((v) => String(v).startsWith("REPLACE_"));
export const app = initializeApp(firebaseConfig);
export const auth = authLib.getAuth(app);
export const {
  onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, updateProfile,
} = authLib;
