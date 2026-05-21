import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Navbar from './Navbar'; 

// 🔥 ปรับปรุง: นำเข้าเฉพาะ db ที่ส่งมาจาก firebase.js (โปรเจกต์ frick-bam)
import { db } from './firebase'; 
import { collection, addDoc, getDocs, query, where, orderBy, deleteDoc, doc } from "firebase/firestore"; 

export default function Review() {
  const location = useLocation();
  const navigate = useNavigate();

  // ดึงข้อมูลภาพยนตร์ที่แถมมาจากปุ่มกดหน้า Home (ถ้ามี)
  const passedTitle = location.state?.passedTitle || "";
  const passedCover = location.state?.passedCover || "";

  // State สำหรับจัดการผู้ใช้งานและฟอร์ม
  const [user, setUser] = useState(null);
  const [movieTitle, setMovieTitle] = useState(passedTitle);
  const [reviewText, setReviewText] = useState("");
  const [imageUrl, setImageUrl] = useState(passedCover); // เก็บลิงก์ภาพพรีวิว
  const [visibility, setVisibility] = useState("public");
  
  // State สำหรับเก็บรายการรีวิวที่ดึงมาจาก Firebase
  const [myReviews, setMyReviews] = useState([]);

  // ⚡ เพิ่มระบบอัปเดตค่าเมื่อเปลี่ยนปุ่มกดภาพยนตร์จากหน้า Home
  useEffect(() => {
    if (location.state?.passedTitle) {
      setMovieTitle(location.state.passedTitle);
    }
    if (location.state?.passedCover) {
      setImageUrl(location.state.passedCover);
    }
  }, [location.state]);

  useEffect(() => {
    // 👤 1. ดึง Email ของคนที่ล็อกอินปัจจุบันจาก Session / Storage หลัก
    const savedEmail = localStorage.getItem("userEmail");
    if (savedEmail) {
      setUser(savedEmail);
      // 📚 2. โหลดเฉพาะรีวิวที่ผูกกับ Email นี้จาก Firebase
      loadReviewsForUser(savedEmail);
    } else {
      setMyReviews([]);
    }
  }, []);

  // 🌐 เปลี่ยนฟังก์ชันโหลดรีวิวให้อ่านค่าจาก Cloud Firestore แบบออนไลน์
  const loadReviewsForUser = async (email) => {
    try {
      const q = query(
        collection(db, "movieReviews"), 
        where("author", "==", email),
        orderBy("createdAt", "desc") // เรียงลำดับจากรีวิวใหม่ล่าสุด
      );
      
      const querySnapshot = await getDocs(q);
      const reviews = [];
      
      querySnapshot.forEach((doc) => {
        // เก็บ ID ของเอกสารบน Firebase เอาไว้ใช้ตอนสั่งลบด้วย
        reviews.push({ id: doc.id, ...doc.data() });
      });
      
      setMyReviews(reviews);
    } catch (error) {
      console.error("Error loading reviews from Firebase: ", error);
    }
  };

  // ฟังก์ชันแปลงไฟล์ภาพเป็น Base64 string เพื่อนำไปเตรียมอัปโหลด
  const handleFileChange = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result); 
    };
    reader.readAsDataURL(file);
  };

  // ฟังก์ชันรองรับการกด Ctrl+V (Paste) วางรูปภาพลงในหน้าเว็บ
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const file = items[i].getAsFile();
        handleFileChange(file);
        e.preventDefault();
        break;
      }
    }
  };

  // ฟังก์ชันจัดฟอร์แมตวันที่พุทธศักราช
  const getThaiFormattedDate = () => {
    const thaiMonths = [
      "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
      "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ];
    const today = new Date();
    const day = today.getDate();
    const month = thaiMonths[today.getMonth()];
    const yearBE = today.getFullYear() + 543; 
    return `${day} ${month} ${yearBE}`;
  };

  // 🚀 ปรับปรุง: บันทึกข้อมูลรีวิวและรูปภาพ Base64 ลงฐานข้อมูลออนไลน์ตรงๆ สะดวกและปลอดภัยกว่า
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!movieTitle.trim() || !reviewText.trim()) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วนก่อนส่งรีวิว");
      return;
    }

    const currentUserEmail = user || "Anonymous";

    try {
      // ถ้ารูปว่างเปล่าให้ดึงรูปภาพดีฟอลต์นิ่งๆ มาแสดงแทน
      const finalImageUrl = imageUrl || "./image.png";

      // 📥 ขั้นตอนที่ 1: รวบรวมชุดข้อมูลรีวิว
      const newReview = {
        title: movieTitle,
        text: reviewText,
        imageUrl: finalImageUrl, 
        author: currentUserEmail,
        visibility: visibility,
        date: getThaiFormattedDate(),
        createdAt: Date.now() // ใช้เป็นตัวกรองลำดับใหม่ล่าสุด
      };

      // 📥 ขั้นตอนที่ 2: สั่งบันทึกข้อมูลทั้งหมดลง Cloud Firestore โดยตรง
      await addDoc(collection(db, "movieReviews"), newReview);
      
      // รีเซ็ตฟอร์มเขียน และโหลดข้อมูลใหม่จากออนไลน์มาโชว์ทันที
      setMovieTitle("");
      setReviewText("");
      setImageUrl("");
      loadReviewsForUser(currentUserEmail);
      
      navigate('/review', { replace: true, state: {} });
      alert("บันทึกรีวิวของคุณลงฐานข้อมูลออนไลน์เรียบร้อยแล้ว! ข้อมูลจะอยู่ถาวรไม่หายแน่นอนครับ");

    } catch (error) {
      console.error("Error saving to Firebase: ", error);
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อระบบฐานข้อมูล กรุณาลองใหม่อีกครั้งครับ");
    }
  };

  // 🗑️ เปลี่ยนฟังก์ชันลบ ให้ไปตามลบข้อมูลบนเอกสารของ Firebase
  const handleDeleteReview = async (id) => {
    if (window.confirm("คุณต้องการลบรีวิวนี้ใช่หรือไม่? ข้อมูลบนออนไลน์จะถูกลบถาวรทันที")) {
      try {
        const currentUserEmail = user || "Anonymous";
        
        // ชี้เป้าเอกสารตามไอดีที่ส่งมาแล้วสั่งลบทำลายทิ้ง
        await deleteDoc(doc(db, "movieReviews", id));
        
        // รีโหลดข้อมูลบนหน้ารีวิวใหม่
        loadReviewsForUser(currentUserEmail);
        alert("ลบข้อมูลรีวิวเรียบร้อยแล้วครับ");
      } catch (error) {
        console.error("Error deleting document: ", error);
        alert("ลบข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
    }
  };

  return (
    <div className="bg-black text-white min-h-screen font-sans" onPaste={handlePaste}>
      
      {/* 🧭 แถบเมนูด้านบน (Navbar) ส่วน官方 */}
      <Navbar />

      {/* 📝 ส่วนเนื้อหาการเขียนรีวิว */}
      <div className="max-w-[800px] mx-auto px-4 py-8">
        <div className="bg-[#121212] border border-neutral-800 rounded-xl p-6 md:p-8 shadow-xl">
          <h2 className="text-xl font-bold mb-6 text-purple-400 border-b border-neutral-800 pb-3">✍️ เขียนความรู้สึกของคุณ (Review - ระบบฐานข้อมูลออนไลน์)</h2>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* ช่องกรอกชื่อหนัง */}
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">ชื่อภาพยนตร์ที่คุณต้องการรีวิว</label>
              <input 
                type="text"
                value={movieTitle}
                onChange={(e) => setMovieTitle(e.target.value)}
                placeholder="พิมพ์ชื่อหนังที่นี่..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            {/* 📸 ช่องอัปโหลดรูปภาพ */}
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">รูปภาพโปสเตอร์/ภาพยนตร์</label>
              <div className="flex flex-col md:flex-row gap-4 items-center bg-neutral-900 border-2 border-dashed border-neutral-800 rounded-lg p-4 hover:border-purple-500/50 transition relative">
                
                {/* พรีวิวรูปที่เลือกหรือวาง */}
                <div className="w-20 h-28 bg-neutral-800 rounded overflow-hidden shrink-0 flex items-center justify-center border border-neutral-700">
                  {imageUrl ? (
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-gray-600">ไม่มีรูปภาพ</span>
                  )}
                </div>

                <div className="flex-1 text-center md:text-left w-full">
                  <p className="text-sm font-medium text-gray-300">คลิกปุ่มด้านล่างเพื่อเลือกไฟล์ หรือคลิกหน้านี้แล้วกด <kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-xs text-purple-400">Ctrl + V</kbd> เพื่อวางรูปได้เลย</p>
                  <input 
                    type="file"
                    accept="image/*"
                    id="file-upload"
                    onChange={(e) => handleFileChange(e.target.files[0])}
                    className="hidden"
                  />
                  <label 
                    htmlFor="file-upload"
                    className="mt-3 inline-block bg-neutral-800 hover:bg-purple-600/80 text-purple-300 hover:text-white font-semibold text-xs px-4 py-2 rounded cursor-pointer transition"
                  >
                    📁 เลือกไฟล์รูปภาพ
                  </label>
                  {imageUrl && (
                    <button 
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="text-xs text-red-400 hover:underline ml-4"
                    >
                      ลบรูปนี้
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ช่องกรอกเนื้อหาคำวิจารณ์ */}
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">เนื้อหาคำวิจารณ์รีวิว</label>
              <textarea 
                rows="5"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="หนังเรื่องนี้สนุกมาก ภาพสวยอลังการ..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-gray-600"
                required
              ></textarea>
            </div>

            {/* ตั้งค่าความเป็นส่วนตัว */}
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">การมองเห็น (Visibility)</label>
              <div className="flex gap-6 items-center bg-neutral-900/60 p-3 rounded-lg border border-neutral-800 w-fit">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input 
                    type="radio" 
                    name="visibility" 
                    value="public" 
                    checked={visibility === "public"}
                    onChange={() => setVisibility("public")}
                    className="accent-purple-500 w-4 h-4" 
                  />
                  🌐 สาธารณะ (ทุกคนเห็นได้)
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input 
                    type="radio" 
                    name="visibility" 
                    value="private" 
                    checked={visibility === "private"}
                    onChange={() => setVisibility("private")}
                    className="accent-purple-500 w-4 h-4" 
                  />
                  🔒 ส่วนตัว (เห็นคนเดียว)
                </label>
              </div>
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                className="w-full bg-purple-600 hover:bg-purple-700 active:scale-[0.99] text-white font-bold text-sm px-6 py-2.5 rounded-lg transition-all shadow-lg shadow-purple-900/20"
              >
                โพสต์รีวิวออนไลน์ในชื่อ {user || "Anonymous"}
              </button>
            </div>
          </form>
        </div>

        {/* 📚 ส่วนแสดงผล "รีวิวของคุณ" ดึงจากระบบออนไลน์ */}
        <div className="mt-12">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-200">
            📋 รีวิวภาพยนตร์ของคุณบน Cloud ({myReviews.length})
            {user && <span className="text-xs font-normal text-purple-400 font-mono">({user})</span>}
          </h2>
          
          {myReviews.length === 0 ? (
            <p className="text-gray-500 text-sm italic bg-[#121212] p-6 rounded-xl border border-neutral-800 text-center">
              {user ? `คุณ ${user} ยังไม่มีข้อมูลรีวิวบนฐานข้อมูลออนไลน์` : "กรุณาล็อกอินเพื่อดูรีวิวของคุณ"}
            </p>
          ) : (
            <div className="space-y-4">
              {myReviews.map((review) => (
                <div key={review.id} className="bg-[#121212] border border-neutral-800 rounded-xl p-5 flex gap-4 items-start relative group">
                  
                  {/* รูปภาพรีวิว */}
                  <div className="w-16 h-24 bg-neutral-800 rounded overflow-hidden shrink-0 shadow-md">
                    <img 
                      src={review.imageUrl} 
                      alt="" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "./image.png"; 
                      }}
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-white text-base md:text-lg truncate">{review.title}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${review.visibility === 'public' ? 'bg-blue-900/50 text-blue-300 border border-blue-500/20' : 'bg-neutral-800 text-gray-400'}`}>
                        {review.visibility === 'public' ? '🌐 Public' : '🔒 Private'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">รีวิวเมื่อ: {review.date}</p>
                    <p className="text-gray-300 text-sm mt-3 bg-neutral-900/40 p-3 rounded border border-neutral-800/40 break-all whitespace-pre-wrap">
                      {review.text}
                    </p>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => handleDeleteReview(review.id)}
                    className="text-gray-600 hover:text-red-500 transition absolute top-5 right-5 text-sm"
                    title="ลบรีวิว"
                  >
                    🗑️ ลบ
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}