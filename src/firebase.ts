import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0169646559",
  appId: "1:323802168628:web:f67b898aab0685818ef961",
  apiKey: "AIzaSyBOaFL9n7x9hpod1wjr2vw9bSIsg3gPJjI",
  authDomain: "gen-lang-client-0169646559.firebaseapp.com",
  storageBucket: "gen-lang-client-0169646559.firebasestorage.app",
  messagingSenderId: "323802168628",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, 'ai-studio-campaignvoluntee-1657b7cf-f3ec-4bfc-abba-28ab44e82c67');
