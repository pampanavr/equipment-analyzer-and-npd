
import React, { useState } from 'react';
import type { ReportInput } from '../types';

interface ConfirmationViewProps {
  originalInput: ReportInput;
  initialText: string;
  onConfirm: (finalText: string) => void;
  onCancel: () => void;
}

export const ConfirmationView: React.FC<ConfirmationViewProps> = ({ originalInput, initialText, onConfirm, onCancel }) => {
  const [text, setText] = useState(initialText);

  const getImagePreview = () => {
    if (!originalInput.image) return null;
    const dataUri = `data:${originalInput.image.mimeType};base64,${originalInput.image.data}`;
    return <img src={dataUri} alt="Input preview" className="rounded-md w-48 h-32 object-cover border"/>;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg animate-fade-in">
      <h2 className="text-2xl font-bold text-blue-600 mb-4">Confirm Your Input</h2>
      <p className="text-gray-600 mb-4">We've analyzed your input. Please review and edit the text below to ensure it accurately describes your equipment before generating the full report.</p>
      
      <div className="flex flex-col md:flex-row gap-6 items-start mb-4">
        <div className="flex-grow w-full">
          <label htmlFor="confirmation-text" className="block text-sm font-medium text-gray-700 mb-1">
            Equipment Description
          </label>
          <textarea
            id="confirmation-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-40 p-3 border border-gray-600 bg-gray-800 text-white rounded-md focus:ring-2 focus:ring-blue-500 transition"
            rows={5}
          />
        </div>
        {originalInput.image && (
          <div className="flex-shrink-0">
            <p className="block text-sm font-medium text-gray-700 mb-1">Original Image</p>
            {getImagePreview()}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={onCancel} className="bg-gray-200 text-gray-700 font-semibold rounded-md px-6 py-2 hover:bg-gray-300 transition-colors">
            Cancel
        </button>
        <button onClick={() => onConfirm(text)} disabled={!text.trim()} className="bg-blue-600 text-white font-semibold rounded-md px-6 py-2 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors">
            Generate
        </button>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
