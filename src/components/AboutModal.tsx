import React from 'react';
import { X, Network, ShieldCheck, Terminal, Server, Cpu, Globe } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl p-6 sm:p-8 rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl shadow-cyan-950/80 space-y-6">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-950 border border-cyan-500/30 text-cyan-400">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-100 font-mono">About NetIntel Suite</h3>
            <p className="text-xs text-slate-400 font-mono">Domain, IP, DNS & WHOIS Intelligence Platform</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-300 leading-relaxed font-sans">
          <p>
            <strong>NetIntel</strong> is a professional cybersecurity and network diagnostic tool engineered to provide instant, structured technical intelligence for any website or domain.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                <Server className="w-4 h-4" /> Native Node DNS
              </div>
              <p className="text-slate-400 text-[11px]">Direct queries for A, AAAA, MX, NS, CNAME, TXT, and SOA zone records.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> IP Geolocation & ASN
              </div>
              <p className="text-slate-400 text-[11px]">Autonomous system identification, ISP naming, country, and approximate coordinates.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="text-amber-400 font-bold flex items-center gap-1.5">
                <Terminal className="w-4 h-4" /> Port 43 Socket WHOIS
              </div>
              <p className="text-slate-400 text-[11px]">Direct TLD server socket queries and RDAP protocol for registrar metadata.</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="text-indigo-400 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Privacy & Security
              </div>
              <p className="text-slate-400 text-[11px]">SSRF prevention, domain normalization, and in-memory TTL caching.</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
