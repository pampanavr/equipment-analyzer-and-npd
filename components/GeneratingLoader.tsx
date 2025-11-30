import React, { useState, useEffect } from 'react';

interface GeneratingLoaderProps {
  message: string;
}

export const GeneratingLoader: React.FC<GeneratingLoaderProps> = ({ message }) => {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prevTime => prevTime + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const paddedSeconds = remainingSeconds.toString().padStart(2, '0');
    return `${minutes}m ${paddedSeconds}s`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-lg">
      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-lg text-gray-700">{message || 'Generating Your Report...'}</p>
      <p className="mt-2 text-2xl font-mono font-bold text-blue-600">{formatTime(elapsedTime)}</p>
      <p className="text-sm text-gray-500">This may take a moment. Please wait.</p>
    </div>
  );
};