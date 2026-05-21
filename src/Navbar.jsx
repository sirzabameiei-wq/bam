import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ searchQuery = "", setSearchQuery, filteredMovies = [], user, handleLogout }) {
  const navigate = useNavigate();
  
  // 🇹🇭🇺🇸 1. ระบบจัดการสถานะภาษาและระบบจำตามอีเมล
  const [lang, setLang] = useState('th');
  const [currentUser, setCurrentUser] = useState(user || null);

  useEffect(() => {
    // ดึงข้อมูลผู้ใช้จาก localStorage เผื่อกรณีที่ไฟล์อื่นเรียกใช้ Navbar โดยไม่ได้ส่ง Props user มา
    const savedEmail = user || localStorage.getItem("userEmail");
    setCurrentUser(savedEmail);

    // โหลดฐานข้อมูลภาษาที่ผูกกับอีเมลจาก localStorage
    const savedMapping = localStorage.getItem('flick_user_lang_mapping');
    const userLangMap = savedMapping ? JSON.parse(savedMapping) : {};

    if (savedEmail) {
      if (userLangMap[savedEmail]) {
        // เคสที่ 1: เป็นอีเมลเก่าที่มีประวัติบันทึกภาษาไว้ -> ดึงภาษานั้นมาใช้
        setLang(userLangMap[savedEmail]);
      } else {
        // เคสที่ 2: เป็นอีเมลใหม่แกะกล่อง -> ให้ค่าเริ่มต้นเด้งเป็นภาษาไทย (th)
        setLang('th');
        // บันทึกอีเมลใหม่นี้ลงในระบบฐานข้อมูลจำลองทันที
        userLangMap[savedEmail] = 'th';
        localStorage.setItem('flick_user_lang_mapping', JSON.stringify(userLangMap));
      }
    } else {
      // เคสที่ไม่ได้ล็อกอิน -> ให้ดึงภาษาทั่วไปจากเบราว์เซอร์ ถ้าไม่มีให้เป็นภาษาไทย
      const guestLang = localStorage.getItem('flick_guest_lang') || 'th';
      setLang(guestLang);
    }
  }, [user]); // ระบบจะตรวจสอบและทำงานทันทีเมื่อพบว่ามีการเปลี่ยนอีเมลผู้ใช้

  // ฟังก์ชันสลับภาษาเมื่อผู้ใช้กดเปลี่ยนที่เมนูดร็อปดาวน์
  const handleLangChange = (selectedLang) => {
    setLang(selectedLang);
    
    if (currentUser) {
      // อัปเดตภาษาผูกเข้ากับอีเมลปัจจุบันลงระบบจำข้อมูล
      const savedMapping = localStorage.getItem('flick_user_lang_mapping');
      const userLangMap = savedMapping ? JSON.parse(savedMapping) : {};
      userLangMap[currentUser] = selectedLang;
      localStorage.setItem('flick_user_lang_mapping', JSON.stringify(userLangMap));
    } else {
      // ถ้าไม่ได้ล็อกอิน ให้จำในฐานะ Guest ทั่วไปเวลาเปลี่ยนหน้า
      localStorage.setItem('flick_guest_lang', selectedLang);
    }
  };

  // ฟังก์ชันสำหรับการล็อกเอาต์เสริมความปลอดภัยให้กับทุกหน้า
  const onLogoutClick = () => {
    if (handleLogout) {
      handleLogout();
    } else {
      localStorage.removeItem("userEmail");
      window.location.reload(); // รีเฟรชหน้าเว็บเคลียร์สถานะใหม่
    }
  };

  // 📝 คลังคีย์คำศัพท์แปลภาษา (ไทย-อังกฤษ)
  const translations = {
    th: {
      searchPlaceholder: "🔍 ค้นหาภาพยนตร์ เรื่องย่อ นักแสดง...",
      noMovie: "ไม่พบภาพยนตร์เรื่องนี้ในระบบ",
      popularSearch: "ภาพยนตร์ในระบบ",
      reviewBtn: "+ รีวิว",
      signIn: "เข้าสู่ระบบ",
      logout: "ออกจากระบบ"
    },
    en: {
      searchPlaceholder: "🔍 Search movies, synopses, actors...",
      noMovie: "Movie not found in our database",
      popularSearch: "POPULAR SEARCHES",
      reviewBtn: "+ Review",
      signIn: "Sign In",
      logout: "Logout"
    }
  };

  return (
    <nav className="bg-[#121212] px-4 py-3 flex items-center justify-between sticky top-0 z-50 border-b border-purple-900/30">
      <div className="flex items-center gap-6 w-full max-w-[1200px] mx-auto">
        
        {/* โลโก้เว็บคลิกกลับหน้าหลัก */}
        <div onClick={() => navigate("/")} className="bg-purple-600 text-black font-black text-xl px-3 py-1 rounded font-mono tracking-tighter cursor-pointer shrink-0">
          FLICK
        </div>
        
        {/* 🔍 ช่องค้นหาอัจฉริยะ (จะทำงานและแสดงผลก็ต่อเมื่อหน้าหลักส่ง setSearchQuery มาให้เท่านั้น) */}
        <div className="flex-1 max-w-3xl relative flex">
          {setSearchQuery ? (
            <>
              <button className="bg-neutral-800 text-white px-4 py-2 rounded-l font-semibold text-sm border-r border-gray-600 hidden md:block">All ▾</button>
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={translations[lang].searchPlaceholder} 
                className="w-full bg-white text-sm text-black px-4 py-2 rounded-r md:rounded-l-none focus:outline-none focus:ring-2 focus:ring-purple-500"
              />

              {/* กล่องผลการค้นหาแบบ Dropdown */}
              {searchQuery && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[#1f1f1f] border border-neutral-700 rounded shadow-2xl overflow-hidden z-50 max-h-[300px] overflow-y-auto">
                  <div className="bg-[#121212] px-4 py-2 text-xs font-bold text-purple-400 uppercase tracking-wider border-b border-neutral-800">
                    {translations[lang].popularSearch}
                  </div>
                  {filteredMovies.length === 0 ? (
                    <div className="p-4 text-sm text-gray-400 italic text-center">{translations[lang].noMovie}</div>
                  ) : (
                    filteredMovies.map((movie, index) => (
                      <div
                        key={`search-item-${movie.id}-${index}`}
                        onClick={() => {
                          setSearchQuery("");
                          navigate("/watch", { state: { title: movie.title, cover: movie.cover, videoUrl: movie.videoUrl || "https://www.w3schools.com/html/mov_bbb.mp4" } });
                        }}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-800 cursor-pointer border-b border-neutral-800/50 text-left transition"
                      >
                        <span className="text-gray-500 text-sm">📈</span>
                        <img src={movie.cover} alt="" className="w-7 h-9 object-cover rounded bg-neutral-800" />
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-white">{movie.title}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          ) : (
            // แถบว่างเว้นระยะในหน้าที่ไม่มีการค้นหา (เช่น หน้า Review)
            <div className="flex-1"></div>
          )}
        </div>

        {/* 🌐 ลิงก์ปุ่มกด และ ตัวเลือกสลับภาษาภาษา */}
        <div className="flex items-center gap-5 text-sm font-semibold text-white shrink-0">
          <Link to="/review" className="hover:text-purple-400 transition hidden md:flex items-center gap-1">
            {translations[lang].reviewBtn}
          </Link>
          
          {currentUser ? (
            <div className="flex items-center gap-3">
              <span className="text-purple-300 text-xs truncate max-w-[800px] md:max-w-none">{currentUser}</span>
              <button onClick={onLogoutClick} className="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded transition text-white font-bold text-xs">
                {translations[lang].logout}
              </button>
            </div>
          ) : (
            <Link to="/login">
              <button className="hover:text-purple-400 transition font-bold">{translations[lang].signIn}</button>
            </Link>
          )}

          {/* 🔘 ปุ่มเลือกภาษา คลีนๆ เอาแค่สองภาษา TH และ EN */}
          <select 
            value={lang} 
            onChange={(e) => handleLangChange(e.target.value)}
            className="bg-neutral-800 text-white border border-neutral-700 rounded px-2 py-1 text-xs font-bold focus:outline-none cursor-pointer hover:border-purple-500"
          >
            <option value="th">TH 🇹🇭</option>
            <option value="en">EN 🇺🇸</option>
          </select>

        </div>
      </div>
    </nav>
  );
}