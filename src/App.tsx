import React, { useState, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { NetworkBackground } from './components/NetworkBackground';
import { HeroSection } from './components/HeroSection';
import { SearchExperience } from './components/SearchExperience';
import { ResultsDashboard } from './components/ResultsDashboard';
import { EmptyState } from './components/EmptyState';
import { AboutModal } from './components/AboutModal';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { AnalysisResult } from './types';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentDomain, setCurrentDomain] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const handleAnalyze = async (rawInput: string) => {
    setIsLoading(true);
    setErrorMessage('');
    setCurrentDomain(rawInput);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: rawInput }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.error || 'Failed to analyze domain. Please check the URL and try again.');
        setAnalysisResult(null);
      } else {
        setAnalysisResult(data);
        // Smooth scroll to results section
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    } catch (err: any) {
      setErrorMessage('Network connection error. Please ensure the server is reachable and try again.');
      setAnalysisResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScrollToSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 relative overflow-x-hidden">
      {/* Animated Network Background Canvas */}
      <NetworkBackground />

      {/* Navigation Bar */}
      <Navbar
        onOpenAbout={() => setAboutOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        onScrollToSearch={handleScrollToSearch}
        onScrollToResults={handleScrollToResults}
        hasResults={!!analysisResult}
      />

      {/* Main Content Area */}
      <main className="relative z-10 pb-16">
        {/* Search Hero Section */}
        <div ref={searchRef}>
          <HeroSection
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        </div>

        {/* Animated Sequential Search Experience Loader */}
        {isLoading && (
          <div className="px-4">
            <SearchExperience domain={currentDomain || 'Target Domain'} />
          </div>
        )}

        {/* Results Dashboard or Empty State */}
        {!isLoading && analysisResult && (
          <div ref={resultsRef} className="animate-fade-in">
            <ResultsDashboard
              result={analysisResult}
              onRefresh={() => handleAnalyze(analysisResult.originalInput)}
              onNewSearch={handleScrollToSearch}
            />
          </div>
        )}

        {!isLoading && !analysisResult && (
          <EmptyState onSelectSample={handleAnalyze} />
        )}
      </main>

      {/* Modals */}
      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />

      {/* Footer */}
      <Footer
        onScrollToSearch={handleScrollToSearch}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenContact={() => setContactOpen(false)}
      />
    </div>
  );
}
