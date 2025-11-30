
import React, { useState, useCallback } from 'react';
import { generateDeveloperManual } from '../services/geminiService';

interface DeveloperManualModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const markdownToHtml = (markdown: string): string => {
    const lines = markdown.split('\n');
    let html = '';
    let inTable = false;
    let inList: 'ul' | 'ol' | null = null;
    let inCode = false;

    lines.forEach((line) => {
        // Code blocks
        if (line.startsWith('```')) {
            if (inCode) {
                html += '</pre>';
                inCode = false;
            } else {
                html += '<pre class="bg-gray-800 text-white p-4 my-4 rounded-md overflow-x-auto text-sm font-mono">';
                inCode = true;
            }
            return;
        }
        if (inCode) {
            html += `${line.replace(/</g, '&lt;').replace(/>/g, '&gt;')}\n`;
            return;
        }

        // Headings
        if (line.startsWith('### ')) { html += `<h3 class="text-lg font-semibold text-blue-700 mt-4 mb-2">${line.substring(4)}</h3>`; return; }
        if (line.startsWith('## ')) { html += `<h2 class="text-xl font-bold text-blue-600 border-b-2 border-gray-200 pb-2 mb-4 mt-6">${line.substring(3)}</h2>`; return; }
        if (line.startsWith('# ')) { html += `<h1 class="text-2xl font-bold text-center text-blue-600 mb-6">${line.substring(2)}</h1>`; return; }
        
        // Horizontal Rule
        if (line.match(/^---+$/)) { html += '<hr class="my-6"/>'; return; }

        // Close lists if line is not a list item
        const isUl = line.match(/^(\s*)- (.*)/) || line.match(/^(\s*)\* (.*)/);
        const isOl = line.match(/^(\s*)\d+\. (.*)/);
        if (inList && !isUl && !isOl) {
            html += inList === 'ul' ? '</ul>' : '</ol>';
            inList = null;
        }

        // Lists
        if (isUl) {
            if (inList !== 'ul') html += '<ul class="list-disc list-inside space-y-2 my-4 pl-4">';
            inList = 'ul';
            html += `<li>${isUl[2]}</li>`;
            return;
        }
        if (isOl) {
            if (inList !== 'ol') html += '<ol class="list-decimal list-inside space-y-2 my-4 pl-4">';
            inList = 'ol';
            html += `<li>${isOl[2]}</li>`;
            return;
        }
        
        // Close table if line is not a table row
        if (inTable && !line.includes('|')) {
            html += '</tbody></table>';
            inTable = false;
        }

        // Tables
        if (line.includes('|')) {
            const isSeparator = /^\s*\|?(-+\|)+-*\s*$/.test(line);
            if(isSeparator) return;

            const columns = line.split('|').map(c => c.trim()).slice(1, -1);
            if (columns.length === 0 && line.trim() === '|') return; 

            if (!inTable) {
                 html += '<table class="w-full border-collapse border border-gray-300 my-4 text-sm">';
                 html += '<thead><tr class="bg-gray-100">';
                 columns.forEach(header => html += `<th class="border border-gray-300 p-2 text-left font-semibold">${header}</th>`);
                 html += '</tr></thead><tbody>';
                 inTable = true;
            } else {
                 html += '<tr>';
                 columns.forEach(cell => html += `<td class="border border-gray-300 p-2 align-top">${cell}</td>`);
                 html += '</tr>';
            }
            return;
        }
        
        if (line.trim()) {
             html += `<p class="my-3 text-gray-700 leading-relaxed">${line}</p>`;
        }
    });

    if (inTable) html += '</tbody></table>';
    if (inList) html += inList === 'ul' ? '</ul>' : '</ol>';
    if (inCode) html += '</pre>';
    
    return html
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code class="bg-gray-200 text-red-600 font-mono py-0.5 px-1.5 rounded-sm text-xs">$1</code>');
};


export const DeveloperManualModal: React.FC<DeveloperManualModalProps> = ({ isOpen, onClose }) => {
  const [manualContent, setManualContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setManualContent(null);
    try {
      const data = await generateDeveloperManual();
      setManualContent(data);
    } catch (err) {
      setError('Failed to generate the manual. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = useCallback(() => {
    if (manualContent) {
        navigator.clipboard.writeText(manualContent).then(() => {
            setCopyStatus('copied');
            setTimeout(() => setCopyStatus('idle'), 2000);
        });
    }
  }, [manualContent]);

  if (!isOpen) {
    return null;
  }
  
  const renderedHtml = manualContent ? markdownToHtml(manualContent) : '';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-blue-600">Developer's Manual</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">&times;</button>
        </div>
        <div className="p-6 overflow-y-auto prose max-w-none">
          {!manualContent && !isLoading && !error && (
            <div className="text-center py-8">
              <p className="mb-4 text-gray-600">Generate a complete developer's manual for this application.</p>
              <button
                onClick={handleGenerate}
                className="bg-blue-600 text-white font-semibold rounded-md px-6 py-3 hover:bg-blue-700 transition duration-200"
              >
                Generate Manual
              </button>
            </div>
          )}
          {isLoading && (
            <div className="flex flex-col items-center justify-center p-8">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-gray-700">Generating Manual...</p>
              <p className="text-sm text-gray-500">This may take a minute.</p>
            </div>
          )}
          {error && <p className="text-red-600 text-center p-8">{error}</p>}
          {manualContent && (
             <div>
                <div className="flex justify-end mb-4">
                    <button onClick={handleCopy} className="bg-gray-200 text-gray-700 font-semibold rounded-md px-4 py-2 text-sm hover:bg-gray-300 transition duration-200 flex items-center gap-2">
                        {copyStatus === 'copied' ? (
                            <><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!</>
                        ) : (
                            <><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg> Copy Markdown</>
                        )}
                    </button>
                </div>
                <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
