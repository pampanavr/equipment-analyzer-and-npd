import React from 'react';
import type { ReportData } from '../../types';
import { simpleMarkdownToHtml } from '../../utils/markdown';

interface MaintenanceTabProps {
  content: ReportData['maintenanceGuide'];
}

export const MaintenanceTab: React.FC<MaintenanceTabProps> = ({ content }) => {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mb-3">Routine Maintenance Schedule</h3>
        <div className="text-gray-700" dangerouslySetInnerHTML={simpleMarkdownToHtml(content.schedule)} />
      </div>
      
      <div>
        <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mb-4">Troubleshooting Guide</h3>
        <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm text-left text-gray-700">
                <thead className="text-xs text-gray-600 uppercase bg-gray-50">
                    <tr>
                        <th scope="col" className="px-4 py-3 w-1/3">Problem</th>
                        <th scope="col" className="px-4 py-3 w-1/3">Possible Cause</th>
                        <th scope="col" className="px-4 py-3 w-1/3">Remedy</th>
                    </tr>
                </thead>
                <tbody>
                    {content.troubleshooting.map((item, index) => (
                        <tr key={index} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-900">{item.problem}</td>
                            <td className="px-4 py-3">{item.cause}</td>
                            <td className="px-4 py-3">{item.remedy}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mb-3">Improvement Ideas</h3>
        <p className="whitespace-pre-wrap">{content.improvements}</p>
      </div>
    </div>
  );
};
