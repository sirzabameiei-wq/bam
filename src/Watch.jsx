import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import Navbar from './Navbar';

// 🔥 นำเข้าการเชื่อมต่อ Firebase จากไฟล์ที่เราสร้างไว้
import { db } from './firebase'; 
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";

// 🍿 ข้อมูลจำลองสำหรับแถว "Up Next"
const upNextList = [
  { id: 1, title: "สัปเหร่อ", type: "Horror / Comedy", duration: "2:25", cover: "dist/สัปเหร่อ_(ภาพยนตร์).jpg", videoUrl: "dist/videoplayback (1).mp4" },
  { id: 2, title: "ธี่หยด", type: "Horror / Thriller", duration: "8:00", cover: "dist/ZeKaiBZiDPWoiG0Uc3z9.webp", videoUrl: "dist/videoplayback.mp4" },
  { id: 3, title: "The Batman", type: "Action / Crime", duration: "2:32", cover: "dist/t8lz262gtojsnK0be5rZ5-o.jpg", videoUrl: "dist/videoplayback (2).mp4" }
];

export default function Watch() {
  const location = useLocation();
  
  // ดึงข้อมูลหนังที่ถูกกดส่งมาจากหน้า Home
  const movieData = location.state || {
    title: "Dune: Part Two",
    cover: "dist/new-poster-for-dune-2-v0-5938pz4qcsic1.webp",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  };

  // States ของระบบ Reaction เดิม
  const [likes, setLikes] = useState(271);
  const [reactions, setReactions] = useState({ love: 124, clap: 45, fire: 88 });

  // 💬 State สำหรับเก็บรีวิวของหนังเรื่องนี้โดยเฉพาะ
  const [movieSpecificReviews, setMovieSpecificReviews] = useState([]);

  // 🌐 ฟังก์ชันคัดกรองดึงรีวิวเฉพาะเรื่องที่เป็น Public จาก Firebase
  const fetchMovieReviews = async () => {
    try {
      const q = query(
        collection(db, "movieReviews"),
        where("title", "==", movieData.title),       // 🛠️ แก้ไขจาก "movieTitle" เป็น "title" เพื่อให้แมตช์กับ Firebase คลาวด์
        where("visibility", "==", "public"),        // ดึงเฉพาะที่เป็นสาธารณะ
        orderBy("createdAt", "desc")                // เรียงจากใหม่ล่าสุดลงไป
      );

      const querySnapshot = await getDocs(q);
      const reviews = [];
      querySnapshot.forEach((doc) => {
        reviews.push({ id: doc.id, ...doc.data() });
      });

      setMovieSpecificReviews(reviews);
    } catch (error) {
      console.error("Error loading movie-specific reviews: ", error);
    }
  };

  // ดักฟังการสลับเปลี่ยนหนัง เพื่อให้โหลดรีวิวตรงเรื่องเสมอ
  useEffect(() => {
    fetchMovieReviews();
  }, [movieData.title]);

  return (
    <div className="bg-[#121212] text-white min-h-screen flex flex-col font-sans select-none">
      
      {/* 🧭 นำ Component Navbar ส่วนกลางเข้ามาเปิดใช้งาน */}
      <Navbar />

      {/* 🎬 MAIN CONTENT LAYOUT */}
      <div className="w-full max-w-[1600px] mx-auto flex-1 flex flex-col lg:flex-row bg-[#121212]">
        
        {/* 🎥 ฝั่งซ้าย: เครื่องเล่นวิดีโอ + ปุ่มแสดงความรู้สึก + กล่องรีวิวคอมเมนต์ */}
        <div className="w-full lg:w-[75%] flex flex-col p-4 md:p-6 lg:pb-6">
          
          {/* Video Player */}
          <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-2xl border border-neutral-800/50">
            <video 
              key={movieData.videoUrl}
              src={movieData.videoUrl} 
              controls 
              autoPlay
              className="w-full h-full object-contain"
            />
          </div>

          {/* 👍 🎭 แถบเครื่องมือ Reactions ด้านล่างวิดีโอ */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-5 pb-4 border-b border-neutral-800/50">
            <div className="flex items-center gap-4">
              <img src={movieData.cover} alt="" className="w-12 h-16 object-cover rounded shadow-md border border-neutral-700/30 shrink-0" />
              <div className="text-left">
                <h2 className="text-xl font-bold tracking-tight text-white">{movieData.title}</h2>
                <p className="text-xs text-purple-400 font-medium mt-0.5">Official Teaser Trailer</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-start sm:justify-end">
              {/* ปุ่ม Like */}
              <button onClick={() => setLikes(likes + 1)} className="bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 px-4 py-2 rounded-full text-sm flex items-center gap-2 transition active:scale-95">
                <span>👍</span> <span className="text-purple-400 font-bold">{likes}</span>
              </button>
              {/* ปุ่ม Love */}
              <button onClick={() => setReactions({...reactions, love: reactions.love + 1})} className="bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 px-4 py-2 rounded-full text-sm flex items-center gap-2 transition active:scale-95">
                <span>❤️</span> <span className="text-red-400 font-bold">{reactions.love}</span>
              </button>
              {/* ปุ่ม Fire */}
              <button onClick={() => setReactions({...reactions, fire: reactions.fire + 1})} className="bg-neutral-900/80 hover:bg-neutral-800 border border-neutral-800/80 px-4 py-2 rounded-full text-sm flex items-center gap-2 transition active:scale-95">
                <span>🔥</span> <span className="text-orange-400 font-bold">{reactions.fire}</span>
              </button>
            </div>
          </div>

          {/* 💬 โซนรีวิวและความคิดเห็นของผู้คนต่อหนังเรื่องนี้โดยเฉพาะ */}
          <div className="mt-8 text-left">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-1 h-5 bg-purple-600 rounded-full" />
              <h3 className="text-lg font-bold tracking-tight text-gray-200">รีวิวและความคิดเห็นเกี่ยวกับเรื่องนี้</h3>
            </div>

            {movieSpecificReviews.length === 0 ? (
              <div className="bg-[#181818] border border-neutral-800/60 rounded-xl p-6 text-center text-gray-400 text-sm">
                ยังไม่มีรีวิวสาธารณะสำหรับภาพยนตร์เรื่องนี้ <Link to="/review" state={{ passedTitle: movieData.title, passedCover: movieData.cover }} className="text-purple-400 hover:underline">ร่วมเขียนรีวิวเป็นคนแรก!</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {movieSpecificReviews.map((review, idx) => (
                  <div key={review.id || `watch-review-${idx}`} className="bg-[#1a1a1a] p-4 rounded-xl border border-neutral-800 flex flex-col justify-between shadow-md">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-purple-400 truncate max-w-[150px]">
                          ✍️ {review.author || "Anonymous"}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {review.date || "เมื่อเร็วๆ นี้"}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-gray-100 truncate mb-1">
                        {review.title}
                      </h4>
                      <p className="text-xs text-gray-400 italic bg-neutral-900/60 p-2.5 rounded border border-neutral-800/40 whitespace-pre-wrap break-all line-clamp-4">
                        "{review.text}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* 📋 ฝั่งขวา: รายการหนัง "Up Next" */}
        <div className="w-full lg:w-[25%] bg-[#121212] lg:border-l border-neutral-800/60 p-4 md:p-6 flex flex-col h-auto lg:h-[calc(100vh-4rem)] overflow-hidden">
          <div className="flex items-center gap-2 mb-4 shrink-0">
            <div className="w-1 h-4 bg-purple-600 rounded-full" />
            <h3 className="text-purple-400 font-bold text-xs tracking-wider uppercase">Up next</h3>
          </div>
          
          <div className="flex flex-col gap-3 overflow-y-auto flex-1 pr-1 scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent">
            {upNextList.map((item, index) => (
              <Link 
                key={`watch-next-item-${item.id}-${index}`} 
                to="/watch"
                state={{ title: item.title, cover: item.cover, videoUrl: item.videoUrl }}
                className="flex gap-3.5 group cursor-pointer hover:bg-neutral-900/60 p-2 rounded-xl transition text-left border border-transparent hover:border-neutral-800/40"
              >
                <div className="relative w-[70px] h-[95px] shrink-0 bg-neutral-900 rounded-lg overflow-hidden border border-neutral-800 shadow-sm">
                  <img src={item.cover} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <div className="absolute inset-0 bg-purple-900/10 group-hover:bg-purple-600/30 transition flex items-center justify-center">
                    <span className="text-white text-lg bg-black/40 w-8 h-8 rounded-full flex items-center justify-center pl-0.5 shadow-md opacity-0 group-hover:opacity-100 transition duration-300 transform scale-90 group-hover:scale-100">▶</span>
                  </div>
                </div>
                <div className="flex flex-col justify-center min-w-0 flex-1">
                  <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">⏱ {item.duration}</span>
                  <h4 className="text-gray-200 font-semibold text-sm truncate group-hover:text-purple-400 transition mt-1">{item.title}</h4>
                  <p className="text-xs text-gray-500 truncate mt-0.5 font-medium">{item.type}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}