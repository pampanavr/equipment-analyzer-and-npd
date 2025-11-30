
import React from 'react';
import type { GroundingSource } from '../../types';

interface SourcesTabProps {
  content: GroundingSource[];
}

export const SourcesTab: React.FC<SourcesTabProps> = ({ content }) => {
  return (
    <div>
        <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mb-4">Sources</h3>
        <ul className="list-disc list-inside space-y-2">
            {content.map((source, index) => (
                <li key={index}>
                    <a
                        href={source.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline hover:text-blue-700"
                    >
                        {source.web.title || source.web.uri}
                    </a>
                </li>
            ))}
        </ul>
    </div>
  );
};
