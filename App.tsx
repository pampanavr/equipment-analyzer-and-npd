import React, { useState, useCallback } from 'react';
import { generateReport, analyzeInput, regenerateDiagram, generateProfessionalTitle } from './services/geminiService';
import type { ReportData, GroundingSource, ReportInput } from './types';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { ReportView } from './components/ReportView';
import { Loader } from './components/Loader';
import { ErrorMessage } from './components/ErrorMessage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { DeveloperManualModal } from './components/GlossaryModal';
import { ConfirmationView } from './components/ConfirmationView';
import { GeneratingLoader } from './components/GeneratingLoader';

type AppState = 'welcome' | 'confirming' | 'generating' | 'report';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('welcome');
  const [report, setReport] = useState<ReportData | null>(null);
  const [sources, setSources] = useState<GroundingSource[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeveloperManualOpen, setIsDeveloperManualOpen] = useState<boolean>(false);
  const [reportTitle, setReportTitle] = useState<string>('');
  const [isRegeneratingDiagram, setIsRegeneratingDiagram] = useState<boolean>(false);

  const [originalInput, setOriginalInput] = useState<ReportInput | null>(null);
  const [analyzedText, setAnalyzedText] = useState<string>('');
  const [loadingMessage, setLoadingMessage] = useState<string>('');

  const handleStartAnalysis = useCallback(async (input: ReportInput) => {
    if (!input.text && !input.image) {
      setError('Please enter an equipment name or upload an image.');
      return;
    }
    
    if (input.text && !input.text.trim()) {
        setError('Please enter an equipment name.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setReport(null);
    setSources(null);
    setOriginalInput(input);
    
    try {
      const text = await analyzeInput(input);
      setAnalyzedText(text);
      setAppState('confirming');
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to analyze the input. ${errorMessage}`);
      setAppState('welcome');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleGenerate = useCallback(async (finalText: string) => {
    setAppState('generating');
    setError(null);
    setAnalyzedText(finalText); // Save the edited text
    
    try {
        setLoadingMessage('Crafting a professional report title...');
        const professionalTitle = await generateProfessionalTitle(finalText);
        setReportTitle(professionalTitle);

        setLoadingMessage('Compiling the detailed technical report...');
        const depth = originalInput?.depth || 'Detailed';
        const language = originalInput?.language || 'English';
        const { reportData, sources: groundingSources } = await generateReport({ text: finalText, depth, language });
        
        setReport(reportData);
        setSources(groundingSources);
        setAppState('report');
    } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to generate the report. ${errorMessage}`);
        setAppState('confirming'); // Go back to confirm view on error
    }
  }, [originalInput]);
  
  const handleCancelConfirmation = useCallback(() => {
    setAppState('welcome');
    setOriginalInput(null);
    setAnalyzedText('');
    setError(null);
  }, []);

  const handleRegenerateDiagram = useCallback(async () => {
    if (!reportTitle) return;

    setIsRegeneratingDiagram(true);
    setError(null); // Clear previous errors
    try {
        const newSvg = await regenerateDiagram(reportTitle);
        setReport(prevReport => {
            if (!prevReport) return null;
            return {
                ...prevReport,
                cadDiagram: {
                    ...prevReport.cadDiagram,
                    svg: newSvg,
                },
            };
        });
    } catch (err) {
        console.error("Diagram regeneration failed:", err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Failed to regenerate the diagram. ${errorMessage}`);
    } finally {
        setIsRegeneratingDiagram(false);
    }
  }, [reportTitle]);

  const renderContent = () => {
    // Show a single error message component above the main content if an error exists.
    const errorComponent = error ? <div className="mb-4"><ErrorMessage message={error} /></div> : null;

    const clearError = () => setError(null);

    switch(appState) {
        case 'welcome':
            return <>{errorComponent}<WelcomeScreen /></>;
        case 'confirming':
            return <>
                {errorComponent}
                <ConfirmationView
                    originalInput={originalInput!}
                    initialText={analyzedText}
                    onConfirm={handleGenerate}
                    onCancel={handleCancelConfirmation}
                />
            </>;
        case 'generating':
            return <GeneratingLoader message={loadingMessage} />;
        case 'report':
            return report ? <>
                {errorComponent}
                <ReportView 
                    report={report} 
                    sources={sources} 
                    title={reportTitle}
                    onRegenerateDiagram={handleRegenerateDiagram}
                    isRegeneratingDiagram={isRegeneratingDiagram}
                />
            </> : null;
        default:
            return <WelcomeScreen />;
    }
  }


  return (
    <div className="bg-gray-100 min-h-screen text-gray-800 font-sans">
      <Header onDeveloperManualClick={() => setIsDeveloperManualOpen(true)} />
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <InputForm
            onSubmit={handleStartAnalysis}
            isLoading={isLoading || appState === 'generating' || isRegeneratingDiagram}
          />
          
          <div className="mt-8">
            {renderContent()}
          </div>
        </div>
      </main>
      <DeveloperManualModal isOpen={isDeveloperManualOpen} onClose={() => setIsDeveloperManualOpen(false)} />
    </div>
  );
};

export default App;