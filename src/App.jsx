import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home"; 
import Login from "./Login"; 
import Review from "./Review"; 
import Watch from "./Watch"; // 👈 1. เพิ่มบรรทัดนี้เพื่อ Import หน้า Watch เข้ามา

export default function App() {
  return (
    <BrowserRouter basename="/bam/">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} /> 
        <Route path="/review" element={<Review />} /> 
        
        {/* 👈 2. เพิ่ม Route สำหรับหน้า Watch ตรงนี้ เพื่อให้เปิดหน้าดู VDO ได้ */}
        <Route path="/watch" element={<Watch />} /> 
      </Routes>
    </BrowserRouter>
  );
}