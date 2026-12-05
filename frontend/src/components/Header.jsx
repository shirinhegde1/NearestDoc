import React, { useState, useEffect, useContext } from 'react';
import { assets } from '../assets/assets';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const Header = () => {
  const [currentBanner, setCurrentBanner] = useState(0);
  const navigate = useNavigate();
  const { token } = useContext(AppContext);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev === 0 ? 1 : 0));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleButtonClick = (link) => {
    if (link === '#prediction') {
      if (!token) {
        navigate('/login');
      } else {
        navigate('/prediction');
      }
    } else if (link.startsWith('#')) {
      // Scroll to section within the same page
      const section = document.querySelector(link);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(link);
    }
  };
  

  const banners = [
    {
      title: 'Book Appointment \n With Trusted Doctors',
      description: 'Simply browse through our extensive list of trusted doctors, schedule your appointment hassle-free.',
      buttonText: 'Book Appointment',
      buttonLink: '#speciality',
      image: assets.group_profiles,
      showImage: true
    },
    {
      title: 'Predict Diseases \n with Prediction Model',
      description: 'Leverage our AI-driven predictive technology to assess health risks early and improve outcomes.',
      extraLine: 'Your health insights, one prediction away.',
      buttonText: 'Try Predictive AI',
      buttonLink: '#prediction',
      image: null,
      showImage: false
    }
  ];

  return (
    <div className='relative w-full bg-gradient-to-r from-[#02213d] via-[#074463] to-[#0a5270] rounded-xl overflow-hidden flex flex-col md:flex-row md:aspect-[2.26/1]'>
      {/* Full-width background image on desktop matching reference banner */}
      <img
        className='hidden md:block absolute inset-0 w-full h-full object-cover object-right-top pointer-events-none select-none'
        src={assets.header_bg}
        alt=""
      />

      {/* Left Content */}
      <div className='relative z-10 md:w-1/2 flex flex-col items-start justify-center gap-3 md:gap-4 px-6 md:pl-12 lg:pl-20 py-10 md:py-8'>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.8 }}
            className='flex flex-col gap-4'
          >
            {/* Title */}
            <p className='text-3xl md:text-4xl lg:text-5xl text-white font-semibold leading-tight md:leading-tight lg:leading-tight whitespace-pre-line'>
              {banners[currentBanner].title}
            </p>

            {/* Description */}
            <div className='flex flex-col gap-3 text-white text-sm font-light'>
              <p className='text-center md:text-left max-w-md'>{banners[currentBanner].description}</p>
              {banners[currentBanner].showImage && (
                <div className='flex items-center justify-center md:justify-start gap-3'>
                  <img className='w-20 md:w-24' src={banners[currentBanner].image} alt="icon" />
                  <span className='text-xs md:text-sm text-white/90 font-normal'>+10k trusted users</span>
                </div>
              )}
            </div>

            {/* Button */}
            <button
              className='flex items-center justify-center gap-2 bg-white px-6 py-2.5 rounded-full text-gray-800 text-sm font-medium m-auto md:m-0 hover:scale-105 transition-all duration-300 w-fit cursor-pointer'
              onClick={() => handleButtonClick(banners[currentBanner].buttonLink)}
            >
              {banners[currentBanner].buttonText}
              <img className='w-3' src={assets.arrow_icon} alt="arrow" />
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right Area (preserves 50/50 split over background on desktop, shows doctors on mobile) */}
      <div className='relative z-10 md:w-1/2 flex items-end justify-center'>
        <img
          className='md:hidden w-full h-auto object-cover object-right'
          src={assets.header_bg}
          alt="header"
        />
      </div>
    </div>
  );
};

export default Header;
