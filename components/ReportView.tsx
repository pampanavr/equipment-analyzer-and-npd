import React, { useState } from 'react';
import { TABS } from '../constants';
import type { ReportData, GroundingSource } from '../types';
import { DescriptionTab } from './tabs/DescriptionTab';
import { CadDiagramTab } from './tabs/CadDiagramTab';
import { KeyComponentsTab } from './tabs/KeyComponentsTab';
import { BoQTab } from './tabs/BoQTab';
import { AbbreviationsTab } from './tabs/AbbreviationsTab';
import { MaintenanceTab } from './tabs/MaintenanceTab';
import { SafetyStandardsTab } from './tabs/SafetyStandardsTab';
import { SourcesTab } from './tabs/SourcesTab';
import { downloadReportAsHtml } from '../utils/downloadReport';

interface ReportViewProps {
  report: ReportData;
  sources: GroundingSource[] | null;
  title: string;
  onRegenerateDiagram: () => void;
  isRegeneratingDiagram: boolean;
}

export const ReportView: React.FC<ReportViewProps> = ({ report, sources, title, onRegenerateDiagram, isRegeneratingDiagram }) => {
  const [activeTab, setActiveTab] = useState(TABS[0].id);

  const handleDownload = () => {
    downloadReportAsHtml(report, sources, title);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'description':
        return <DescriptionTab content={report.description} />;
      case 'cadDiagram':
        return <CadDiagramTab 
                  content={report.cadDiagram} 
                  onRegenerate={onRegenerateDiagram}
                  isRegenerating={isRegeneratingDiagram}
               />;
      case 'keyComponents':
        return <KeyComponentsTab content={report.keyComponents} />;
      case 'boq':
        return <BoQTab content={report.billOfQuantities} />;
      case 'abbreviations':
        return <AbbreviationsTab content={report.abbreviations} />;
      case 'maintenance':
        return <MaintenanceTab content={report.maintenanceGuide} />;
      case 'safety':
        return <SafetyStandardsTab content={report.safetyStandards} />;
      case 'sources':
        return sources ? <SourcesTab content={sources} /> : null;
      default:
        return null;
    }
  };
  
  const visibleTabs = TABS.filter(tab => {
    if (tab.id === 'sources') return sources && sources.length > 0;
    if (tab.id === 'safety') return report.safetyStandards && report.safetyStandards.length > 0;
    return true;
  });

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="flex justify-between items-center border-b border-gray-200 pr-4 sm:pr-6">
        <nav className="flex flex-wrap -mb-px px-4 sm:px-6" aria-label="Tabs">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
                mr-4 last:mr-0
              `}
            >
              {tab.label}
            </button>
          ))}
        </nav>
        <button
          onClick={handleDownload}
          className="bg-blue-600 text-white font-semibold rounded-md px-4 py-2 text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-blue-500 transition duration-200 flex items-center gap-2"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download
        </button>
      </div>
      <div className="p-4 sm:p-6 text-gray-700 leading-relaxed">
        {renderContent()}
      </div>
    </div>
  );
};