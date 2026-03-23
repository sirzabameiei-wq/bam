import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";

// 🎬 1. ข้อมูลหนังจำลอง (Mock Data) เอาไว้โชว์หน้าเว็บชั่วคราว
const mockMovies = [
  { id: 1, title: "สัปเหร่อ", year: "2023", desc: "เรื่องราวสยองขวัญปนฮาในหมู่บ้าน", cover: "/สัปเหร่อ_(ภาพยนตร์).jpg" },
  { id: 2, title: "ธี่หยด", year: "2023", desc: "เสียงหลอนยามค่ำคืนที่ไม่มีใครอยากได้ยิน", cover: "/ZeKaiBZiDPWoiG0Uc3z9.webp" },
  { id: 3, title: "Dune: Part Two", year: "2024", desc: "สงครามจักรวาลแห่งทะเลทราย", cover: "/5938pz4qcsic1.jpeg" },
];

// 🎨 2. สไตล์ (CSS แบบ Inline)
const styles = {
  app: { fontFamily: "sans-serif", backgroundColor: "#0f172a", color: "white", minHeight: "100vh", margin: 0 },
  nav: { display: "flex", justifyContent: "space-between", padding: "20px 40px", backgroundColor: "#1e293b", alignItems: "center" },
  logo: { fontSize: "24px", fontWeight: "bold", color: "#38bdf8", textDecoration: "none" },
  navLinks: { display: "flex", gap: "20px" },
  link: { color: "white", textDecoration: "none", fontSize: "16px" },
  container: { padding: "40px", maxWidth: "1000px", margin: "0 auto" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "20px", marginTop: "20px" },
  card: { backgroundColor: "#1e293b", borderRadius: "10px", padding: "10px", textAlign: "center", cursor: "pointer" },
  image: { width: "100%", borderRadius: "8px" },
  button: { padding: "10px 20px", margin: "10px 10px 0 0", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" },
  btnWatchlist: { backgroundColor: "#38bdf8", color: "white" },
  btnWatched: { backgroundColor: "#22c55e", color: "white" }
};

// 🖥️ 3. หน้าแรก (Home)
const Home = () => {
  const navigate = useNavigate();
  return (
    <div style={styles.container}>
      <h2>🔥 หนังฮิตกำลังมาแรง</h2>
      <input type="text" placeholder="🔍 ค้นหาหนังที่นี่..." style={{ padding: "10px", width: "100%", borderRadius: "5px", border: "none", marginBottom: "20px" }} />
      <div style={styles.grid}>
        {mockMovies.map((movie) => (
          <div key={movie.id} style={styles.card} onClick={() => navigate(`/movie/${movie.id}`)}>
            <img src={movie.cover} alt={movie.title} style={styles.image} />
            <h3>{movie.title}</h3>
            <p>{movie.year}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// 🖥️ 4. หน้ารายละเอียดหนัง (Movie Detail)
const MovieDetail = () => {
  return (
    <div style={styles.container}>
      <div style={{ display: "flex", gap: "30px", backgroundColor: "#1e293b", padding: "30px", borderRadius: "10px" }}>
        <img src={mockMovies[0].cover} alt="cover" style={{ width: "250px", borderRadius: "10px" }} />
        <div>
          <h1 style={{ color: "#38bdf8" }}>{mockMovies[0].title} ({mockMovies[0].year})</h1>
          <p>{mockMovies[0].desc}</p>
          <hr style={{ borderColor: "#334155", margin: "20px 0" }} />
          
          <h3>📝 จัดการหนังเรื่องนี้</h3>
          <button style={{ ...styles.button, ...styles.btnWatchlist }}>➕ อยากดู (Watchlist)</button>
          <button style={{ ...styles.button, ...styles.btnWatched }}>✅ ดูแล้ว (Watched)</button>

          <div style={{ marginTop: "20px" }}>
            <textarea placeholder="เขียนรีวิวของคุณที่นี่..." style={{ width: "100%", height: "80px", padding: "10px", borderRadius: "5px" }}></textarea>
            <button style={{ ...styles.button, backgroundColor: "#eab308", color: "black", marginTop: "10px" }}>⭐ บันทึกรีวิว</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 🖥️ 5. หน้าโปรไฟล์ (Profile)
const Profile = () => {
  return (
    <div style={styles.container}>
      <h2>👤 โปรไฟล์ของฉัน (My Profile)</h2>
      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        <div style={{ flex: 1, backgroundColor: "#1e293b", padding: "20px", borderRadius: "10px" }}>
          <h3 style={{ color: "#38bdf8" }}>📌 หนังที่ดองไว้ (Watchlist)</h3>
          <ul><li>Dune: Part Two (2024)</li></ul>
        </div>
        <div style={{ flex: 1, backgroundColor: "#1e293b", padding: "20px", borderRadius: "10px" }}>
          <h3 style={{ color: "#22c55e" }}>✅ หนังที่ดูแล้ว & รีวิว</h3>
          <ul><li>สัปเหร่อ - ให้คะแนน 9/10 (สนุกมาก!)</li></ul>
        </div>
      </div>
    </div>
  );
};

// 🚀 6. ตัวควบคุมหลัก (App Component)
export default function App() {
  return (
      <div style={styles.app}>
        {/* แถบนำทางด้านบน */}
        <nav style={styles.nav}>
          <Link to="/" style={styles.logo}>🍿 FlickFinder</Link>
          <div style={styles.navLinks}>
            <Link to="/" style={styles.link}>หน้าแรก</Link>
            <Link to="/profile" style={styles.link}>โปรไฟล์ของฉัน</Link>
          </div>
        </nav>

        {/* ระบบสลับหน้า */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
  );
}