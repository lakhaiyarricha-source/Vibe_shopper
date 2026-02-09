
import React from 'react';

const Hero: React.FC = () => {
  return (
    <div className="relative h-64 md:h-96 lg:h-[450px]">
      <div className="absolute inset-0 bg-gradient-to-t from-[#eaeded] to-transparent z-10"></div>
      <img 
        src="https://picsum.photos/seed/shop/1200/600" 
        alt="Hero Banner" 
        className="w-full h-full object-cover"
      />
      <div className="absolute top-10 left-1/2 transform -translate-x-1/2 z-20 w-full max-w-7xl px-4">
        <div className="bg-white p-4 text-center rounded shadow-sm">
          <p className="text-sm">You are on vibe-shopper.com. Enjoy an AI-first shopping experience with millions of products at your fingertips. <a href="#" className="text-blue-700 hover:underline">Explore featured deals here</a></p>
        </div>
      </div>
    </div>
  );
};

export default Hero;
