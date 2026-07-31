import React from 'react';
import { Network, Shield, Heart, Terminal, Globe, Github } from 'lucide-react';

interface FooterProps {
  onScrollToSearch: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onScrollToSearch,
  onOpenAbout,
  onOpenContact,
}) => {
  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950/90 backdrop-blur-2xl text-slate-400 font-mono text-xs z-10 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2 font-bold text-base text-slate-100">
              <div className="p-1.5 rounded-lg bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                <Network className="w-4 h-4" />
              </div>
              <span className="text-cyan-400">Net</span>Intel
            </div>
            <p className="text-slate-400 text-xs leading-relaxed font-sans">
              Modern network intelligence suite for instant IP resolution, DNS record parsing, ISP Autonomous System mapping, and WHOIS lookup.
            </p>
          </div>

          {/* Col 2: Quick Navigation */}
          <div className="space-y-2">
            <h4 className="text-slate-200 font-bold uppercase tracking-wider text-[11px]">Quick Tools</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <button onClick={onScrollToSearch} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  Domain & IP Analyzer
                </button>
              </li>
              <li>
                <button onClick={onScrollToSearch} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  DNS Record Inspector
                </button>
              </li>
              <li>
                <button onClick={onScrollToSearch} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  WHOIS Registration Query
                </button>
              </li>
              <li>
                <button onClick={onScrollToSearch} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  ISP & ASN Geolocation
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Resources & Info */}
          <div className="space-y-2">
            <h4 className="text-slate-200 font-bold uppercase tracking-wider text-[11px]">Company & Legal</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <button onClick={onOpenAbout} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  About Architecture
                </button>
              </li>
              <li>
                <button onClick={onOpenContact} className="hover:text-cyan-400 transition-colors cursor-pointer">
                  Contact Support
                </button>
              </li>
              <li>
                <span className="text-slate-500">API Standard: REST v1</span>
              </li>
              <li>
                <span className="text-slate-500">Compliance: RDAP / ICANN</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Tech Stack Badges */}
          <div className="space-y-2">
            <h4 className="text-slate-200 font-bold uppercase tracking-wider text-[11px]">Engine Specs</h4>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['Node.js', 'Express REST', 'React 19', 'Tailwind v4', 'Socket WHOIS', 'RDAP Protocol', 'Native DNS'].map((tech) => (
                <span key={tech} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>NetIntel is designed for legitimate diagnostic & network informational use.</span>
          </div>

          <div>
            © {new Date().getFullYear()} NetIntel Security Lab. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
