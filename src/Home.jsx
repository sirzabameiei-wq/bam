import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './Navbar'; 

// 🔥 นำเข้าการเชื่อมต่อ Firebase จากไฟล์ที่เราสร้างไว้
import { db } from './firebase'; 
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";

// 🍿 ข้อมูลภาพยนตร์หลัก
const heroMovies = [
  {
    id: 1,
    title: "Dune: Part Two",
    year: "2024",
    duration: "2h 46m",
    category: "Action / Adventure / Sci-Fi",
    desc: "พอล อะเทรเดส ร่วมมือกับ ชานี และชาวเฟรเมน เพื่อล้างแค้นกลุ่มกบฏที่ทำลายครอบครัวของเขา...",
    cover: "dist/new-poster-for-dune-2-v0-5938pz4qcsic1.webp",
    backdrop: "dist/dune2-hero_orig.jpg",
    subtitle: "Watch the teaser",
    videoUrl: "dist/videoplayback (3).mp4" 
  },
  {
    id: 2,
    title: "Oppenheimer",
    year: "2023",
    duration: "3h",
    category: "Biography / Drama / History",
    desc: "เรื่องราวของ เจ. โรเบิร์ต ออปเพนไฮเมอร์ นักวิทยาศาสตร์ชาวอเมริกันและบทบาทของเขาในการพัฒนาลูกระเบิดปรมาณู",
    cover: "dist/71lqDylcvGL.jpg",
    backdrop: "dist/a5HOutp1V22x5itXrQNzxdcxXTdpx9Y07mpRTTPa7KYw3ke9vA1.png", 
    subtitle: "Watch the Trailer",
    videoUrl: "dist/videoplayback (4).mp4" 
  },
  {
    id: 3,
    title: "The Batman",
    year: "2022",
    duration: "2h 56m",
    category: "Action / Crime / Drama",
    desc: "เมื่อฆาตกรต่อเนื่องสุดซาดิสม์เริ่มลอบสังหารบุคคลสำคัญทางการเมืองในก็อตแธม แบทแมนต้องออกสืบสวน...",
    cover: "dist/The_Batman_(film)_poster.jpg",
    backdrop: "dist/32259_jb62.jpg",
    subtitle: "Watch the Trailer",
    videoUrl: "dist/videoplayback (2).mp4" 
  }
];

const upNextMovies = [
  { id: 1, title: "สัปเหร่อ", subtitle: "Watch the Trailer", duration: "2:25", likes: "271", loves: "124", cover: "dist/สัปเหร่อ_(ภาพยนตร์).jpg", videoUrl: "dist/videoplayback (1).mp4" },
  { id: 2, title: "ธี่หยด", subtitle: "Watch the Trailer", duration: "8:00", likes: "198", loves: "71", cover: "dist/ZeKaiBZiDPWoiG0Uc3z9.webp", videoUrl: "dist/videoplayback.mp4" },
  { id: 3, title: "The Batman", subtitle: "Watch the Trailer", duration: "2:32", likes: "1.5K", loves: "786", cover: "dist/t8lz262gtojsnK0be5rZ5-o.jpg", videoUrl: "dist/videoplayback (2).mp4" },
];

const categories = ["Summer Watch Guide", "Samurai Cinema", "Cannes Red Carpet", "Star Wars", "Superheroes"];

const trendingMovies = [
  { id: 1, title: "สัปเหร่อ", rating: "8.5", cover: "dist/สัปเหร่อ_(ภาพยนตร์).jpg", videoUrl: "dist/videoplayback (1).mp4" },
  { id: 2, title: "ธี่หยด", rating: "7.9", cover: "dist/ZeKaiBZiDPWoiG0Uc3z9.webp", videoUrl: "dist/videoplayback.mp4" },
  { id: 3, title: "Dune: Part Two", rating: "9.0", cover: "dist/Dune_Part_Two_poster.jpeg", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
  { id: 4, title: "The Batman", rating: "8.2", cover: "dist/t8lz262gtojsnK0be5rZ5-o.jpg", videoUrl: "dist/videoplayback (2).mp4" },
  { id: 5, title: "Oppenheimer", rating: "8.9", cover: "dist/Oppenheimer_(film).jpg", videoUrl: "dist/videoplayback (4).mp4" },
  { id: 6, title: "F1 The Movie", rating: "8.1", cover: "dist/MV5BNGI0MDI4NjEtOWU3ZS00ODQyLWFhYTgtNGYxM2ZkM2Q2YjE3XkEyXkFqcGc@._V1_.jpg", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
  { id: 7, title: "The Witches", rating: "7.9", cover: "dist/The_Witches_(Official_2020_Film_Poster).png", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" },
];

const top10Movies = [
  { 
    id: 1, rank: 1, title: "The Boys", type: "TV Series", year: "2019-2026", eps: "40 eps", rating: "8.6", votes: "872K", 
    desc: "A group of vigilantes set out to take down corrupt superheroes who abuse their superpowers.", 
    cover: "dist/MV5BZjU4OWNiYzQtMzc1NS00NjZlLTgyYTctZWY4ZmEzMTkxYjA4XkEyXkFqcGc@._V1_.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  { 
    id: 2, rank: 2, title: "Off Campus", type: "TV Series", year: "2026-", eps: "9 eps", rating: "8.2", votes: "8.9K", 
    desc: "A college-set romantic drama chronicling the unexpected love story between a music student and the university's star hockey player...", 
    cover: "dist/MV5BZTk3NmQyZDEtNWIwZS00OTExLTgyMGYtNTgzNWNhMWZjNjA2XkEyXkFqcGc@._V1_.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  { 
    id: 3, rank: 3, title: "Dutton Ranch", type: "TV Series", year: "2026-", eps: "9 eps", rating: "8.5", votes: "2.6K", 
    desc: "Beth Dutton and Rip Wheeler fight to survive on their cherished 7,000-acre ranch amid tough times and stiff competition...", 
    cover: "dist/MV5BMzk0YTExY2EtYzI1NS00M2ZlLWFjOGUtMTQyMDY1MmE2ZGViXkEyXkFqcGc@._V1_.jpg",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  { 
    id: 4, rank: 4, title: "Oppenheimer", type: "Movie", year: "2023", eps: "3h", rating: "8.9", votes: "1.2M", 
    desc: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.", 
    cover: "dist/Oppenheimer_(film).jpg",
    videoUrl: "dist/videoplayback (4).mp4"
  },
  { 
    id: 5, rank: 5, title: "สัปเหร่อ", type: "Movie", year: "2023", eps: "2h 5m", rating: "8.5", votes: "120K", 
    desc: "เรื่องราวสยองขวัญและเสียงหัวเราะของวัยรุ่นไทบ้าน กับการเผชิญหน้ากับวิญญาณและความรักที่พังทลาย", 
    cover: "dist/สัปเหร่อ_(ภาพยนตร์).jpg",
    videoUrl: "dist/videoplayback (1).mp4"
  },
];

// รวมข้อมูลหนังทั้งหมดในหน้านี้ไว้สำหรับใช้ค้นหา
const allMoviesForSearch = [...heroMovies, ...upNextMovies, ...trendingMovies, ...top10Movies];

export default function Home() {
  const navigate = useNavigate(); 
  const [user, setUser] = useState(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState(""); 
  
  const [publicReviews, setPublicReviews] = useState([]);
  const reviewsRef = useRef(null);
  const trendingRef = useRef(null); 
  const top10Ref = useRef(null);

  // 🌐 ฟังก์ชันดึงเฉพาะรีวิวแบบ Public จากระบบ Firebase ออนไลน์
  const fetchPublicReviews = async () => {
    try {
      const q = query(
        collection(db, "movieReviews"), 
        where("visibility", "==", "public"),
        orderBy("createdAt", "desc") // เอาข้อมูลใหม่ขึ้นก่อน
      );
      
      const querySnapshot = await getDocs(q);
      const reviews = [];
      querySnapshot.forEach((doc) => {
        reviews.push({ id: doc.id, ...doc.data() });
      });
      
      setPublicReviews(reviews);
    } catch (error) {
      console.error("Error loading public reviews from Firebase: ", error);
    }
  };

  useEffect(() => {
    const savedEmail = localStorage.getItem("userEmail");
    if (savedEmail) {
      setUser(savedEmail);
    }

    // เรียกดึงข้อมูลรีวิวออนไลน์ทันทีที่หน้าเว็บโหลดเสร็จ
    fetchPublicReviews();

    const handleStorageChange = (e) => {
      if (e.key === 'userEmail') {
        setUser(localStorage.getItem("userEmail"));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    setUser(null);
  };

  const scroll = (direction, ref) => {
    if (!ref.current) return;
    const scrollAmount = ref.current.clientWidth * 0.8;
    if (direction === 'left') {
      ref.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    } else {
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const handlePrevHero = () => {
    setCurrentHeroIndex((prev) => (prev === 0 ? heroMovies.length - 1 : prev - 1));
  };

  const handleNextHero = () => {
    setCurrentHeroIndex((prev) => (prev === heroMovies.length - 1 ? 0 : prev + 1));
  };

  const activeHero = heroMovies[currentHeroIndex];

  // คัดกรองรายชื่อหนังตามที่ผู้ใช้พิมพ์ค้นหา (ไม่ซ้ำชื่อกัน)
  const filteredMovies = searchQuery
    ? allMoviesForSearch.filter((movie, index, self) =>
        movie.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        self.findIndex(m => m.title === movie.title) === index
      )
    : [];

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      
      {/* 🧭 เสียบ Navbar ตัวใหม่เข้าแทนที่โค้ดเมนูเดิมทั้งหมดเรียบร้อย */}
      <Navbar 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredMovies={filteredMovies}
        user={user}
        handleLogout={handleLogout}
      />

      {/* 🎬 Hero Section */}
      <div className="max-w-[1200px] mx-auto pt-4 px-4 flex flex-col lg:flex-row gap-2">
        <div className="relative w-full lg:w-[68%] h-[400px] md:h-[550px] bg-neutral-900 group overflow-hidden rounded-sm">
          <img 
            src={activeHero.backdrop} 
            onClick={() => navigate("/watch", { state: { title: activeHero.title, cover: activeHero.cover, videoUrl: activeHero.videoUrl } })} 
            className="w-full h-full object-cover opacity-60 transition-all duration-500 cursor-pointer" 
            alt="Backdrop" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
          
          <button onClick={handlePrevHero} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 border border-purple-500/30 bg-black/60 hover:bg-purple-600 text-white p-3 md:p-5 rounded-r transition-all duration-300 opacity-0 group-hover:opacity-100 hidden md:block">
            <span className="text-3xl font-light leading-none">‹</span>
          </button>
          <button onClick={handleNextHero} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 border border-purple-500/30 bg-black/60 hover:bg-purple-600 text-white p-3 md:p-5 rounded-l transition-all duration-300 opacity-0 group-hover:opacity-100 hidden md:block">
            <span className="text-3xl font-light leading-none">›</span>
          </button>

          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 flex items-end gap-4 md:gap-6">
            <div 
              onClick={() => navigate("/watch", { state: { title: activeHero.title, cover: activeHero.cover, videoUrl: activeHero.videoUrl } })} 
              className="relative w-24 md:w-36 rounded shadow-xl border border-purple-500/30 bg-neutral-800 shrink-0 cursor-pointer"
            >
              <img src={activeHero.cover} alt="Cover" className="w-full h-full object-cover rounded transition-all duration-500" />
              <Link to="/review" state={{ passedTitle: activeHero.title, passedCover: activeHero.cover }} onClick={(e) => e.stopPropagation()}>
                <button className="absolute top-0 left-0 bg-purple-600 text-white px-2 py-1 rounded-br hover:bg-purple-700 text-sm font-bold">+</button>
              </Link>
            </div>
            
            <div className="flex-1 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 text-left">
              <div className="flex gap-4 items-start md:items-center">
                
                <Link 
                  to="/watch" 
                  state={{ title: activeHero.title, cover: activeHero.cover, videoUrl: activeHero.videoUrl }}
                  className="w-12 h-12 md:w-16 md:h-16 shrink-0 bg-purple-600/80 hover:bg-purple-600 border-2 border-purple-400 rounded-full flex items-center justify-center transition group/play"
                >
                  <span className="text-white text-xl md:text-2xl ml-1 group-hover/play:scale-110 transition">▶</span>
                </Link>

                <div onClick={() => navigate("/watch", { state: { title: activeHero.title, cover: activeHero.cover, videoUrl: activeHero.videoUrl } })} className="cursor-pointer">
                  <span className="bg-purple-900/60 text-purple-300 text-xs font-bold px-2 py-0.5 rounded border border-purple-500/30 mb-2 inline-block">FEATURED SPOTLIGHT</span>
                  <h1 className="text-2xl md:text-4xl font-bold text-white flex items-center gap-2 transition-all hover:text-purple-400">
                    {activeHero.title}
                  </h1>
                  <p className="text-purple-300 text-base md:text-xl mt-1">{activeHero.subtitle}</p>
                  <p className="text-gray-400 text-xs md:text-sm mt-1 line-clamp-2 md:line-clamp-none max-w-xl">{activeHero.desc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Up Next Section */}
        <div className="hidden lg:flex w-[32%] flex-col h-[550px]">
          <h3 className="text-purple-400 font-bold text-lg mb-2 text-left">Up next</h3>
          <div className="bg-[#121212] flex-1 overflow-y-auto flex flex-col p-4 gap-6 scrollbar-thin scrollbar-thumb-purple-900/50">
            {upNextMovies.map((movie, index) => (
              <div 
                key={`home-upnext-item-${movie.id}-${index}`} 
                onClick={() => navigate("/watch", { state: { title: movie.title, cover: movie.cover, videoUrl: movie.videoUrl } })}
                className="flex gap-4 group cursor-pointer text-left"
              >
                <div className="relative w-24 h-36 shrink-0 bg-neutral-800 rounded">
                  <img src={movie.cover} alt={movie.title} className="w-full h-full object-cover rounded" />
                  <div className="absolute inset-0 bg-purple-900/20 group-hover:bg-purple-600/50 transition flex items-center justify-center">
                    <span className="text-white text-3xl opacity-0 group-hover:opacity-100 transition">▶</span>
                  </div>
                </div>
                <div className="flex-1 py-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-gray-400 text-sm">⏱ {movie.duration}</span>
                  </div>
                  <h4 className="text-white font-medium text-lg leading-tight group-hover:text-purple-400 mt-1 transition">{movie.title}</h4>
                  <p className="text-gray-400 text-sm mt-1">{movie.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="max-w-[1200px] mx-auto px-4 mt-6 flex gap-3 overflow-x-auto scrollbar-none pb-2">
        {categories.map((cat, index) => (
          <button key={`category-btn-${index}`} className="whitespace-nowrap px-4 py-1.5 border border-purple-500/40 rounded-full text-purple-200 hover:bg-purple-900/40 transition text-sm font-semibold">
            {cat} ›
          </button>
        ))}
      </div>

      {/* Top 10 Section */}
      <main className="max-w-[1200px] mx-auto px-4 py-10 border-t border-purple-900/30 mt-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1 h-7 bg-purple-600 rounded-full" />
          <h2 className="text-2xl font-bold tracking-tight hover:text-purple-400 cursor-pointer transition text-left">Top 10 on FLICK this week ›</h2>
        </div>

        <div className="relative group">
          <button onClick={() => scroll('left', top10Ref)} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 p-4 border border-purple-900/50 rounded-r opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-900 text-white hidden md:block">
            <span className="text-2xl leading-none">‹</span>
          </button>
          <div ref={top10Ref} className="flex overflow-x-auto gap-5 pb-4 scrollbar-none">
            {top10Movies.map((movie, index) => (
              <div 
                key={`home-top10-item-${movie.id}-${index}`} 
                onClick={() => navigate("/watch", { state: { title: movie.title, cover: movie.cover, videoUrl: movie.videoUrl } })} 
                className="min-w-[280px] md:min-w-[320px] bg-[#1a1a1a] rounded-xl overflow-hidden shadow-xl border border-neutral-800 hover:border-purple-500/50 transition-all duration-300 group/card flex flex-col cursor-pointer"
              >
                <div className="h-48 md:h-52 overflow-hidden bg-neutral-800 relative">
                  <img src={movie.cover} alt={movie.title} className="w-full h-full object-cover group-hover/card:scale-105 transition duration-300" />
                  <Link to="/review" state={{ passedTitle: movie.title, passedCover: movie.cover }} onClick={(e) => e.stopPropagation()}>
                    <button className="absolute top-0 left-0 bg-black/70 text-white px-2 py-1 rounded-br hover:bg-gray-800 text-sm font-bold opacity-80">+</button>
                  </Link>
                </div>
                <div className="p-4 text-left flex-1 flex flex-col relative">
                  <div className="bg-blue-500 text-white font-black px-2 py-0.5 rounded text-xs absolute -top-3 left-4 shadow-md">#{movie.rank}</div>
                  <h3 className="font-bold text-lg md:text-xl mt-1 text-gray-100 group-hover/card:text-purple-400 transition">{movie.title}</h3>
                  <p className="text-gray-400 text-xs mt-1">{movie.type} • {movie.year} • {movie.eps}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex items-center gap-1 text-purple-400 font-bold text-sm"><span>★</span> {movie.rating}</div>
                    <span className="text-gray-500 text-xs">({movie.votes})</span>
                  </div>
                  <button className="text-blue-400 hover:text-blue-300 text-sm font-semibold mt-2 flex items-center gap-1 w-fit transition" onClick={(e) => e.stopPropagation()}>
                    <span className="text-lg leading-none">👁</span> Mark as watched
                  </button>
                  <p className="text-gray-400 text-sm mt-3 line-clamp-3 leading-relaxed border-t border-neutral-800 pt-3">{movie.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => scroll('right', top10Ref)} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 p-4 border border-purple-900/50 rounded-l opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-900 text-white hidden md:block">
             <span className="text-2xl leading-none">›</span>
          </button>
        </div>
      </main>

      {/* Trending Today Section */}
      <main className="max-w-[1200px] mx-auto px-4 pb-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1 h-7 bg-purple-600 rounded-full" />
          <h2 className="text-2xl font-bold tracking-tight text-left">หนังฮิตแนะนำสำหรับคุณ (Trending Today)</h2>
        </div>
        <div className="relative group">
          <button onClick={() => scroll('left', trendingRef)} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 p-4 border border-purple-900/50 rounded-r opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-900 text-white hidden md:block">
            <span className="text-2xl leading-none">‹</span>
          </button>
          <div ref={trendingRef} className="flex overflow-x-auto gap-5 pb-4 scrollbar-none">
            {trendingMovies.map((movie, index) => (
              <div 
                key={`home-trending-item-${movie.id}-${index}`} 
                onClick={() => navigate("/watch", { state: { title: movie.title, cover: movie.cover, videoUrl: movie.videoUrl } })} 
                className="min-w-[180px] md:min-w-[200px] bg-[#1a1a1a] rounded-xl overflow-hidden shadow-xl border border-neutral-800 hover:border-purple-500/40 transition-all duration-300 group/card cursor-pointer"
              >
                <div className="h-64 md:h-72 overflow-hidden bg-neutral-800 relative">
                  <img src={movie.cover} alt={movie.title} className="w-full h-full object-cover group-hover/card:scale-105 transition duration-300" />
                </div>
                <div className="p-3 text-left">
                  <div className="flex items-center gap-1 text-purple-400 font-bold text-sm"><span>★</span> {movie.rating}</div>
                  <h3 className="font-bold text-sm md:text-base mt-1 text-gray-100 truncate group-hover/card:text-purple-400 transition">{movie.title}</h3>
                  <Link to="/review" state={{ passedTitle: movie.title, passedCover: movie.cover }} onClick={(e) => e.stopPropagation()}>
                    <button className="w-full mt-3 bg-neutral-800 hover:bg-purple-600/80 text-purple-300 hover:text-white font-semibold text-sm py-2 rounded transition">
                      + Review
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => scroll('right', trendingRef)} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 p-4 border border-purple-900/50 rounded-l opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-900 text-white hidden md:block">
             <span className="text-2xl leading-none">›</span>
          </button>
        </div>
      </main>

      {/* โซนรีวิว "ผู้คนคิดเกี่ยวกับเรื่องนี้" */}
      <main className="max-w-[1200px] mx-auto px-4 pb-16 border-t border-purple-900/30 pt-10">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1 h-7 bg-purple-600 rounded-full" />
          <h2 className="text-2xl font-bold tracking-tight text-left">ผู้คนคิดเกี่ยวกับเรื่องนี้</h2>
        </div>
        
        {publicReviews.length === 0 ? (
          <div className="bg-[#121212] border border-neutral-800 rounded-xl p-8 text-center text-gray-400 text-sm">
            ยังไม่มีรีวิวจากผู้ใช้ในขณะนี้ <Link to="/review" className="text-purple-400 hover:underline">คลิกที่นี่เพื่อเขียนรีวิวแรกของคุณ!</Link>
          </div>
        ) : (
          <div className="relative group">
            <button onClick={() => scroll('left', reviewsRef)} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 p-4 border border-purple-900/50 rounded-r opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-900 text-white hidden md:block">
              <span className="text-2xl leading-none">‹</span>
            </button>
            
            <div ref={reviewsRef} className="flex overflow-x-auto gap-5 pb-4 scrollbar-none">
              {publicReviews.map((review, idx) => (
                <div 
                  key={review.id || `public-review-${idx}`} 
                  onClick={() => navigate("/watch", { state: { title: review.title, cover: review.cover } })}
                  className="w-[280px] md:w-[340px] shrink-0 bg-[#1a1a1a] rounded-xl overflow-hidden shadow-xl border border-neutral-800 hover:border-purple-500/40 transition-all duration-300 group/card cursor-pointer flex flex-col justify-between"
                >
                  {/* 🛠️ แก้ไขคีย์จาก review.imageUrl เป็น review.cover เพื่อให้สอดคล้องกับ Firebase และ Review.jsx */}
                  <div className="w-full h-44 md:h-52 shrink-0 overflow-hidden bg-neutral-800 relative">
                    <img 
                      src={review.cover || "dist/new-poster-for-dune-2-v0-5938pz4qcsic1.webp"} 
                      alt={review.title} 
                      onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = "dist/new-poster-for-dune-2-v0-5938pz4qcsic1.webp"; // ใช้โปสเตอร์ที่มีในระบบเป็น Fallback แทนรูปแตก
                      }}
                      className="w-full h-full object-cover object-center group-hover/card:scale-105 transition duration-300" 
                    />
                  </div>
                  
                  <div className="p-4 text-left flex-1 flex flex-col justify-between min-w-0">
                    <div className="min-w-0">
                      <div className="text-purple-400 font-bold text-xs truncate mb-1">
                        ✍️ {review.author || "Anonymous"}
                      </div>
                      <h3 className="font-bold text-sm md:text-base text-gray-100 truncate group-hover/card:text-purple-400 transition">
                        {review.title}
                      </h3>
                      <p className="text-gray-400 text-xs mt-2 line-clamp-3 leading-relaxed italic bg-neutral-900/50 p-2 rounded border border-neutral-800 break-all whitespace-pre-wrap">
                        "{review.text}"
                      </p>
                    </div>
                    <div className="text-[10px] text-gray-500 text-right mt-3 pt-2 border-t border-neutral-800/50">
                      {review.date || "ล่าสุด"}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={() => scroll('right', reviewsRef)} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/80 p-4 border border-purple-900/50 rounded-l opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-900 text-white hidden md:block">
               <span className="text-2xl leading-none">›</span>
            </button>
          </div>
        )}
      </main>

    </div>
  );
}