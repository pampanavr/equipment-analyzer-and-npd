
import React from 'react';
import type { ReportData } from '../../types';

interface SafetyStandardsTabProps {
  content: ReportData['safetyStandards'];
}

export const SafetyStandardsTab: React.FC<SafetyStandardsTabProps> = ({ content }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mb-3">Applicable Safety Standards</h3>
      {content.map((standard, index) => (
        <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h4 className="font-bold text-gray-800">{standard.name}</h4>
          <p className="mt-1 text-gray-600">{standard.description}</p>
        </div>
      ))}
    </div>
  );
};
