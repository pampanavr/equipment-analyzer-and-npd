import React from 'react';
import type { ReportData } from '../../types';

interface KeyComponentsTabProps {
  content: ReportData['keyComponents'];
}

export const KeyComponentsTab: React.FC<KeyComponentsTabProps> = ({ content }) => {
  return (
    <div className="space-y-6">
      {content.map((component, index) => (
        <div key={index} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h3 className="text-lg font-bold text-blue-600">{index + 1}. {component.name}</h3>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div className="col-span-1 md:col-span-2"><strong className="text-gray-600">Function:</strong> {component.function}</div>
            <div><strong className="text-gray-600">Typical Specs:</strong> {component.specs}</div>
            <div><strong className="text-gray-600">Common Failure Modes:</strong> {component.failureModes}</div>
            <div><strong className="text-gray-600">Maintenance Tips:</strong> {component.maintenance}</div>
            <div><strong className="text-gray-600">Possible Improvements:</strong> {component.improvements}</div>
          </div>
        </div>
      ))}
    </div>
  );
};