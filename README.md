import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQiNYK2Wr1KVfnICUuZHTpEDQeLLI4qKA",
  authDomain: "noor-islamic-c2880.firebaseapp.com",
  projectId: "noor-islamic-c2880",
  storageBucket: "noor-islamic-c2880.firebasestorage.app",
  messagingSenderId: "525458935146",
  appId: "1:525458935146:web:22785d4fe33c3ba465e913",
  measurementId: "G-Q1CB8M2CBZ"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();


