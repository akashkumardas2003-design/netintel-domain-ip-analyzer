import React, { useState } from 'react';
import { ShieldCheck, Network, Globe, Server, FileText, Info, Mail, Menu, X, Terminal } from 'lucide-react';

interface NavbarProps {
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onScrollToSearch: () => void;
  onScrollToResults: () => void;
  hasResults: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAbout,
  onOpenContact,
  onScrollToSearch,
  onScrollToResults,
  hasResults,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-cyan-500/20 shadow-lg shadow-cyan-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={onScrollToSearch}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-400/30 text-cyan-400 shadow-md shadow-cyan-500/10">
              <Network className="w-5 h-5 text-cyan-400 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-slate-950 animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-bold text-lg text-slate-100 tracking-tight">
                <span className="text-cyan-400">Net</span>Intel
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-semibold">
                  v2.4 PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block font-mono">
                Network & Domain Intelligence Suite
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={onScrollToSearch}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-all"
            >
              <Globe className="w-4 h-4 text-cyan-400" />
              Home
            </button>

            {hasResults && (
              <button
                onClick={onScrollToResults}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-emerald-400 hover:bg-slate-900/60 transition-all"
              >
                <Terminal className="w-4 h-4 text-emerald-400" />
                Results Dashboard
              </button>
            )}

            <button
              onClick={onScrollToSearch}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-all"
            >
              <Server className="w-4 h-4 text-cyan-400" />
              DNS Inspector
            </button>

            <button
              onClick={onScrollToSearch}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-all"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              WHOIS Lookup
            </button>

            <button
              onClick={onOpenAbout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-all"
            >
              <Info className="w-4 h-4 text-slate-400" />
              About
            </button>

            <button
              onClick={onOpenContact}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60 transition-all"
            >
              <Mail className="w-4 h-4 text-slate-400" />
              Contact
            </button>
          </nav>

          {/* Action Badge & CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs text-slate-300 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>RDAP & DNSSEC Standard</span>
            </div>
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-900 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950/95 backdrop-blur-2xl px-4 pt-3 pb-6 space-y-2">
          <button
            onClick={() => {
              onScrollToSearch();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-cyan-400 text-left text-sm font-medium"
          >
            <Globe className="w-4 h-4 text-cyan-400" />
            Home / Domain Analyzer
          </button>

          {hasResults && (
            <button
              onClick={() => {
                onScrollToResults();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-emerald-400 text-left text-sm font-medium"
            >
              <Terminal className="w-4 h-4 text-emerald-400" />
              Results Dashboard
            </button>
          )}

          <button
            onClick={() => {
              onScrollToSearch();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-cyan-400 text-left text-sm font-medium"
          >
            <Server className="w-4 h-4 text-cyan-400" />
            DNS Inspector
          </button>

          <button
            onClick={() => {
              onScrollToSearch();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-cyan-400 text-left text-sm font-medium"
          >
            <FileText className="w-4 h-4 text-cyan-400" />
            WHOIS Lookup
          </button>

          <button
            onClick={() => {
              onOpenAbout();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-cyan-400 text-left text-sm font-medium"
          >
            <Info className="w-4 h-4 text-slate-400" />
            About NetIntel
          </button>

          <button
            onClick={() => {
              onOpenContact();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-cyan-400 text-left text-sm font-medium"
          >
            <Mail className="w-4 h-4 text-slate-400" />
            Contact & Support
          </button>
        </div>
      )}
    </header>
  );
};
