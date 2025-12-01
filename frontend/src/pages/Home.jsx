import React, { useEffect, useState } from "react";
import './Home.css';

// Import ảnh
import img1 from '../image/home_1.jpg';
import img2 from '../image/home_2.jpg';
import img3 from '../image/home_3.jpeg';
import logo from '../image/logo.webp';

function Home() {
  const images = [img1, img2, img3];
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto slide mỗi 5 giây
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="home-container">

      {/* 🔥 Header Floating */}
      <div className="home-title-bar">
        <img src={logo} alt="hcmut-logo" className="home-title-logo" />
        <h1 className="home-title-text">HCMUT Tutor App</h1>
      </div>

      {/* Ảnh slideshow */}
      {images.map((src, index) => (
        <img
          key={index}
          src={src}
          alt={`slide-${index}`}
          className={`slide ${index === currentIndex ? 'active' : ''}`}
        />
      ))}

      {/* dot indicator */}
      <div className="dots">
        {images.map((_, idx) => (
          <div
            key={idx}
            className={`dot ${idx === currentIndex ? "active-dot" : ""}`}
            onClick={() => setCurrentIndex(idx)}
          ></div>
        ))}
      </div>
    </div>
  );
}

export default Home;
