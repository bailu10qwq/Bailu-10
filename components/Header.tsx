import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center py-12 px-4">
      <div className="inline-block p-4 rounded-full bg-white/50 backdrop-blur-sm shadow-sm mb-4">
        <span className="text-4xl">🎨</span>
      </div>
      <h1 className="text-5xl md:text-6xl font-comic font-bold text-gray-900 mb-4 tracking-tight">
        Dream<span className="text-primary">Color</span>
      </h1>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto font-comic">
        Instantly generate a personalized coloring book for your child using AI.
      </p>
    </header>
  );
};