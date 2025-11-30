
import React from 'react';

export const Loader: React.FC = () => (
  <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-lg">
    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    <p className="mt-4 text-lg text-gray-700">Analyzing Input...</p>
    <p className="text-sm text-gray-500">Please wait while the AI processes your request.</p>
  </div>
);
