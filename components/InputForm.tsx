import React, { useState, useRef } from 'react';
import { ReportInput } from '../types';
import { AudioRecorderModal } from './AudioRecorderModal';

interface InputFormProps {
  onSubmit: (input: ReportInput) => void;
  isLoading: boolean;
}

interface UploadedImage {
    base64Data: string;
    name: string;
    dataUri: string;
    mimeType: string;
}

const LANGUAGES = [
    { code: 'English', name: 'English' },
    { code: 'Telugu', name: 'Telugu (తెలుగు)' },
    { code: 'Hindi', name: 'Hindi (हिन्दी)' },
    { code: 'Tamil', name: 'Tamil (தமிழ்)' },
    { code: 'Kannada', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'Malayalam', name: 'Malayalam (മലയാളം)' },
    { code: 'Bengali', name: 'Bengali (বাংলা)' },
    { code: 'Gujarati', name: 'Gujarati (ગુજરાતી)' },
    { code: 'Marathi', name: 'Marathi (मराठी)' },
    { code: 'Punjabi', name: 'Punjabi (ਪੰਜਾਬੀ)' },
];


export const InputForm: React.FC<InputFormProps> = ({
  onSubmit,
  isLoading,
}) => {
  const [equipmentName, setEquipmentName] = useState('');
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [depth, setDepth] = useState<'Basic' | 'Detailed' | 'Expert'>('Detailed');
  const [language, setLanguage] = useState('English');
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedImage) {
        onSubmit({ image: { mimeType: uploadedImage.mimeType, data: uploadedImage.base64Data }, depth, language });
    } else {
        onSubmit({ text: equipmentName, depth, language });
    }
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUri = e.target?.result as string;
            const base64Data = dataUri.split(',')[1];
            setUploadedImage({
                base64Data,
                name: file.name,
                dataUri,
                mimeType: file.type,
            });
            setEquipmentName(''); // Clear text input
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            setEquipmentName(text);
            setUploadedImage(null); // Clear image input
        };
        reader.readAsText(file);
    } else {
        alert('Unsupported file type. Please upload an image or a .txt file.');
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEquipmentName(e.target.value);
    if(e.target.value) {
        setUploadedImage(null);
    }
  }

  const handleTranscript = (transcript: string) => {
    setEquipmentName(transcript);
    setUploadedImage(null);
    setIsAudioModalOpen(false);
  }

  const handleTriggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const hasContent = !!equipmentName || !!uploadedImage;

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-300 rounded-md px-4 py-1.5 focus-within:ring-2 focus-within:ring-blue-500 transition duration-200">
            <input
              type="text"
              value={equipmentName}
              onChange={handleTextChange}
              placeholder="Type, upload, or record your equipment..."
              className="flex-grow bg-transparent text-gray-800 focus:outline-none w-full py-1.5"
              disabled={isLoading || !!uploadedImage}
            />
            <button type="button" onClick={handleTriggerFileUpload} disabled={isLoading} className="text-gray-500 hover:text-blue-600 disabled:text-gray-300 transition-colors p-1" aria-label="Upload file">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.59a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,.txt" />
            <button type="button" onClick={() => setIsAudioModalOpen(true)} disabled={isLoading} className="text-gray-500 hover:text-blue-600 disabled:text-gray-300 transition-colors p-1" aria-label="Record voice">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line></svg>
            </button>
        </div>

        {uploadedImage && (
            <div className="relative group w-48 h-32">
                <img src={uploadedImage.dataUri} alt="Uploaded preview" className="rounded-md w-full h-full object-cover"/>
                <button 
                    type="button" 
                    onClick={() => setUploadedImage(null)} 
                    className="absolute top-1 right-1 bg-black bg-opacity-50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove image"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
        )}
        
        <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
                <label htmlFor="depth-select" className="mb-1 text-sm font-medium text-gray-700">Analysis Depth</label>
                <select
                    id="depth-select"
                    value={depth}
                    onChange={(e) => setDepth(e.target.value as 'Basic' | 'Detailed' | 'Expert')}
                    disabled={isLoading}
                    className="w-full bg-gray-50 border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition duration-200"
                >
                    <option value="Basic">Basic</option>
                    <option value="Detailed">Detailed</option>
                    <option value="Expert">Expert</option>
                </select>
            </div>
            <div className="flex-1">
                <label htmlFor="language-select" className="mb-1 text-sm font-medium text-gray-700">Output Language</label>
                <select
                    id="language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    disabled={isLoading}
                    className="w-full bg-gray-50 border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none transition duration-200"
                >
                    {LANGUAGES.map(lang => (
                        <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                </select>
            </div>
        </div>


        <button
          type="submit"
          className="flex items-center justify-center bg-blue-600 text-white font-semibold rounded-md px-6 py-3 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed transition duration-200"
          disabled={isLoading || !hasContent}
        >
          {isLoading ? 'Analyzing...' : 'Start'}
        </button>
      </form>
      <AudioRecorderModal 
        isOpen={isAudioModalOpen} 
        onClose={handleTranscript} 
        onCancel={() => setIsAudioModalOpen(false)} 
      />
    </div>
  );
};