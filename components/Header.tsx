
import React from 'react';

interface HeaderProps {
  onDeveloperManualClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onDeveloperManualClick }) => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 md:px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl md:text-3xl font-bold text-center text-blue-600 tracking-wider flex-grow">
          Equipment Analyzer and NPD
        </h1>
        <button
          onClick={onDeveloperManualClick}
          className="bg-gray-100 text-blue-600 font-semibold rounded-md p-2 text-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition duration-200"
          aria-label="Open Developer's Manual"
          title="Developer's Manual"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
        </button>
      </div>
    </header>
  );
};
