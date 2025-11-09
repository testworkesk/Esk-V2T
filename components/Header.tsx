
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="no-print bg-slate-900/50 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-slate-700">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl md:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
          Gemini Voice-to-Form
        </h1>
        <p className="text-sm text-slate-400 hidden sm:block">Your AdeptSK-AI-Powered Form Assistant</p>
      </div>
    </header>
  );
};

export default Header;
