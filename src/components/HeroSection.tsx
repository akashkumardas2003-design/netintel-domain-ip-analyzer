import React, { useState, useEffect } from 'react';
import { Search, Globe, Network, ArrowRight, AlertCircle, Shield, CheckCircle2, RefreshCw } from 'lucide-react';
import { normalizeInput } from '../services/validator';

interface HeroSectionProps {
  onAnalyze: (rawInput: string) => void;
  isLoading: boolean;
  errorMessage?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onAnalyze,
  isLoading,
  errorMessage,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [localError, setLocalError] = useState('');
  const [previewDomain, setPreviewDomain] = useState('');

  // Live normalization preview as user types
  useEffect(() => {
    if (!inputVal.trim()) {
      setPreviewDomain('');
      setLocalError('');
      return;
    }

    const norm = normalizeInput(inputVal);
    if (norm.isValid) {
      setPreviewDomain(norm.normalized);
      setLocalError('');
    } else {
      setPreviewDomain('');
    }
  }, [inputVal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) {
      setLocalError('Please enter a valid website URL or domain name.');
      return;
    }

    const norm = normalizeInput(inputVal);
    if (!norm.isValid) {
      setLocalError(norm.error || 'Please enter a valid website URL or domain name.');
      return;
    }

    setLocalError('');
    onAnalyze(inputVal);
  };

  const handleChipClick = (domain: string) => {
    setInputVal(domain);
    setLocalError('');
    onAnalyze(domain);
  };

  return (
    <div className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center z-10">
      {/* Top Cyber Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-6 shadow-lg shadow-cyan-950/40">
        <Shield className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
        <span>Real-Time DNS • WHOIS • Geolocation • ISP Lookup</span>
      </div>

      {/* Main Headline */}
      <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-100 tracking-tight leading-tight mb-4">
        Explore Any Website's <br className="hidden sm:inline" />
        <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent">
          Network Information
        </span>
      </h1>

      {/* Subtitle */}
      <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
        Enter a domain name to discover its IP address, DNS records, ISP information, hosting country, and WHOIS details in seconds.
      </p>

      {/* Search Input Box */}
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="relative group">
          <div className="relative flex flex-col sm:flex-row items-center bg-slate-900/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-2 shadow-2xl shadow-cyan-950/50 focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all">
            {/* Left Icon */}
            <div className="hidden sm:flex items-center justify-center pl-4 pr-2 text-cyan-400">
              <Globe className="w-6 h-6 animate-pulse" />
            </div>

            {/* Input Field */}
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Enter website URL or domain... (e.g. example.com)"
              disabled={isLoading}
              className="w-full bg-transparent px-4 py-3 sm:py-4 text-base sm:text-lg text-slate-100 placeholder-slate-500 focus:outline-none font-mono tracking-wide"
              aria-label="Website URL or Domain Name"
            />

            {/* Clear button if typed */}
            {inputVal && !isLoading && (
              <button
                type="button"
                onClick={() => setInputVal('')}
                className="pr-2 text-slate-500 hover:text-slate-300 text-sm font-mono"
              >
                Clear
              </button>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto mt-2 sm:mt-0 flex items-center justify-center gap-2.5 px-7 py-3.5 sm:py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold text-base rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span>Analyze Website</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Live Input Normalization Preview */}
        {previewDomain && !localError && (
          <div className="mt-2.5 flex items-center justify-center gap-2 text-xs text-cyan-300 font-mono bg-cyan-950/60 border border-cyan-500/20 py-1.5 px-3 rounded-lg max-w-md mx-auto">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Target Domain Normalized: <strong className="text-emerald-300">{previewDomain}</strong></span>
          </div>
        )}

        {/* Validation / Error Display */}
        {(localError || errorMessage) && (
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-red-300 bg-red-950/80 border border-red-500/40 py-2.5 px-4 rounded-xl shadow-md font-mono animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{localError || errorMessage}</span>
          </div>
        )}

        {/* Example Quick Shortcut Chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            Try analyzing:
          </span>

          {['google.com', 'github.com', 'cloudflare.com', 'wikipedia.org', 'openai.com'].map((domain) => (
            <button
              key={domain}
              onClick={() => handleChipClick(domain)}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 font-mono transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {domain}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
