import React from 'react';
import type { ReportData } from '../../types';
import { simpleMarkdownToHtml } from '../../utils/markdown';

interface DescriptionTabProps {
  content: ReportData['description'];
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mb-3">{title}</h3>
        {typeof children === 'string' ? (
            <p className="whitespace-pre-wrap text-gray-700">{children}</p>
        ) : (
            <div className="text-gray-700">{children}</div>
        )}
    </div>
);


export const DescriptionTab: React.FC<DescriptionTabProps> = ({ content }) => {
  return (
    <div className="space-y-6">
      <Section title="Overview">{content.overview}</Section>
      <Section title="Purpose & Applications">{content.purpose}</Section>
      <Section title="Working Principle">{content.workingPrinciple}</Section>
      <Section title="Key Specifications">
        <div dangerouslySetInnerHTML={simpleMarkdownToHtml(content.specifications)} />
      </Section>
    </div>
  );
};
