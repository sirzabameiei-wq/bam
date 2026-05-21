import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// 🔥 นำเข้า auth จากไฟล์คอนฟิก Firebase ของคุณ
import { auth } from "./firebase";
// 🔥 นำเข้าฟังก์ชันล็อกอินของ Firebase Auth
import { signInWithEmailAndPassword } from "firebase/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false); // เพิ่มสเตตัสโหลดระหว่างเช็คบัญชี
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // 🔐 1. ส่งอีเมลและรหัสผ่านไปตรวจสอบที่เซิร์ฟเวอร์ Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 💾 2. บันทึกอีเมลลง localStorage เพื่อให้ระบบเดิมที่เขียนไว้ตรวจจับสถานะล็อกอินได้เหมือนเดิม
      localStorage.setItem("userEmail", user.email);

      alert(`เข้าสู่ระบบสำเร็จ!\nยินดีต้อนรับ ${user.email}`);
      
      // เด้งกลับหน้าแรก
      navigate("/");
    } catch (error) {
      console.error("Login Error: ", error.code);
      
      // แปลง Error Message ให้อ่านง่ายสำหรับผู้ใช้
      switch (error.code) {
        case "auth/invalid-email":
          alert("รูปแบบอีเมลไม่ถูกต้องครับ");
          break;
        case "auth/invalid-credential":
          alert("อีเมลหรือรหัสผ่านไม่ถูกต้อง โปรดตรวจสอบอีกครั้งครับ");
          break;
        case "auth/user-not-found":
          alert("ไม่พบบัญชีผู้ใช้นี้ในระบบครับ");
          break;
        case "auth/wrong-password":
          alert("รหัสผ่านไม่ถูกต้องครับ");
          break;
        default:
          alert("เกิดข้อผิดพลาดในการเข้าสู่ระบบ: " + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="bg-gray-900 p-8 rounded-xl shadow-2xl w-full max-w-md border border-purple-500/30">
        <h2 className="text-3xl font-bold text-center text-white mb-8">
          Sign <span className="text-purple-500">In</span>
        </h2>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-gray-400 text-sm font-semibold mb-2">Email Address</label>
            <input 
              type="email" 
              placeholder="you@example.com"
              className="w-full px-4 py-3 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-700 disabled:opacity-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 text-sm font-semibold mb-2">Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 border border-gray-700 disabled:opacity-50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 disabled:bg-purple-800 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="mt-6 flex justify-between items-center text-sm text-gray-500">
          <Link to="/" className="hover:text-purple-400 transition duration-200">
            ← กลับไปหน้าแรก
          </Link>
          
          {/* แนะนำให้เพิ่มปุ่มสมัครสมาชิกพ่วงไปด้วยเลย เผื่อผู้ใช้ยังไม่มีไอดีในระบบ Firebase ของคุณครับ */}
          <Link to="/register" className="text-purple-400 hover:underline transition duration-200">
            สมัครสมาชิกใหม่
          </Link>
        </div>
      </div>
    </div>
  );
}