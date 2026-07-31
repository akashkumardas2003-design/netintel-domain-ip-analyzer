import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle, Shield, Radio, Cpu, Network, Globe } from 'lucide-react';

interface SearchExperienceProps {
  domain: string;
}

const STEPS = [
  { id: 'init', label: 'Initializing network analysis...' },
  { id: 'resolve', label: 'Resolving domain and hostname...' },
  { id: 'ip', label: 'Finding IP address (IPv4 / IPv6)...' },
  { id: 'dns', label: 'Querying DNS records (A, AAAA, MX, NS, TXT, SOA)...' },
  { id: 'isp', label: 'Checking ISP & Autonomous System (ASN)...' },
  { id: 'geo', label: 'Finding hosting country & geographic coordinates...' },
  { id: 'whois', label: 'Parsing WHOIS domain registration records...' },
  { id: 'prep', label: 'Preparing results dashboard...' },
];

export const SearchExperience: React.FC<SearchExperienceProps> = ({ domain }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    setCurrentStepIndex(0);
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < STEPS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 450); // Progress every 450ms

    return () => clearInterval(interval);
  }, [domain]);

  const progressPercent = Math.round(((currentStepIndex + 1) / STEPS.length) * 100);

  return (
    <div className="max-w-2xl mx-auto my-8 p-6 sm:p-8 rounded-2xl bg-slate-900/90 border border-cyan-500/30 backdrop-blur-2xl shadow-2xl shadow-cyan-950/60 z-20 relative">
      {/* Top Header Radar Animation */}
      <div className="flex flex-col items-center justify-center text-center mb-6">
        <div className="relative flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-slate-950 border border-cyan-500/40 text-cyan-400">
          <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-ping" />
          <div className="absolute inset-2 rounded-full border border-emerald-500/20 animate-pulse" />
          <Radio className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: '4s' }} />
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Network className="w-5 h-5 text-cyan-400" />
          Analyzing <span className="text-cyan-300 font-mono underline decoration-cyan-500/50">{domain}</span>
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Running diagnostic queries against public DNS root servers & RDAP endpoints
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
          <span className="flex items-center gap-1.5 text-cyan-400">
            <Cpu className="w-3.5 h-3.5" />
            Analysis Progress
          </span>
          <span className="text-emerald-400 font-bold">{progressPercent}%</span>
        </div>

        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-indigo-400 rounded-full transition-all duration-300 shadow-md shadow-cyan-500/50"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Sequential Status Log Steps */}
      <div className="space-y-2.5 bg-slate-950/80 p-4 rounded-xl border border-slate-800/80 font-mono text-xs max-h-60 overflow-y-auto">
        {STEPS.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          const isPending = idx > currentStepIndex;

          return (
            <div
              key={step.id}
              className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
                isCurrent
                  ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : isDone
                  ? 'text-slate-400 opacity-90'
                  : 'text-slate-600 opacity-40'
              }`}
            >
              {isDone && <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              {isCurrent && <Loader2 className="w-4 h-4 text-cyan-400 animate-spin flex-shrink-0" />}
              {isPending && <div className="w-4 h-4 rounded-full border border-slate-700 flex-shrink-0" />}

              <span className="flex-1">{step.label}</span>

              {isDone && <span className="text-[10px] text-emerald-400/80 font-mono">[OK]</span>}
              {isCurrent && <span className="text-[10px] text-cyan-400 font-mono animate-pulse">[RUNNING]</span>}
            </div>
          );
        })}
      </div>

      <div className="mt-4 text-center">
        <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 font-mono">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          Safe & non-intrusive lookup using standard DNS and RDAP protocols
        </p>
      </div>
    </div>
  );
};
