import React from 'react';
import type { ReportData } from '../../types';

interface AbbreviationsTabProps {
  content: ReportData['abbreviations'];
}

export const AbbreviationsTab: React.FC<AbbreviationsTabProps> = ({ content }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
      {content.map((item, index) => (
        <div key={index} className="flex items-start">
          <dt className="w-24 flex-shrink-0 font-bold text-blue-600">{item.term}:</dt>
          <dd className="text-gray-700">{item.definition}</dd>
        </div>
      ))}
    </div>
  );
};