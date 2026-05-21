// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// 🍿 1. นำเข้า Firestore สำหรับระบบรีวิวหนัง และ Auth สำหรับระบบล็อกอิน
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration (อัปเดตเป็นโปรเจกต์ frick-bam เรียบร้อยครับ)
const firebaseConfig = {
  apiKey: "AIzaSyCPj_Azcbw-QHSycp8UokI-HmrCYR0_Fq0",
  authDomain: "frick-bam.firebaseapp.com",
  projectId: "frick-bam",
  storageBucket: "frick-bam.firebasestorage.app",
  messagingSenderId: "600087957983",
  appId: "1:600087957983:web:5361b4c47f7cfd05bc346a",
  measurementId: "G-GJYMEMV0L2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// 🛠️ 2. ประกาศและส่งออก (Export) ตัวแปรให้หน้า Home และ Watch เอาไปใช้งานได้ทันที
export const db = getFirestore(app);   // สำหรับจัดการฐานข้อมูลรีวิวหนังออนไลน์
export const auth = getAuth(app);     // สำหรับระบบล็อกอิน (ถ้ามี)