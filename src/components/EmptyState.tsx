import React from 'react';
import { Globe, Network, Server, MapPin, FileText, ShieldCheck, Zap } from 'lucide-react';

interface EmptyStateProps {
  onSelectSample: (domain: string) => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onSelectSample }) => {
  const features = [
    {
      icon: <Network className="w-6 h-6 text-cyan-400" />,
      title: 'IP Address Lookup',
      desc: 'Resolves IPv4 and IPv6 addresses across multiple authoritative root resolvers.',
    },
    {
      icon: <Server className="w-6 h-6 text-emerald-400" />,
      title: 'Authoritative DNS Records',
      desc: 'Queries A, AAAA, MX, NS, CNAME, TXT, and SOA records with TTL and priorities.',
    },
    {
      icon: <MapPin className="w-6 h-6 text-indigo-400" />,
      title: 'Hosting & ISP Location',
      desc: 'Identifies Autonomous System (ASN), ISP operator, country, region, and coordinates.',
    },
    {
      icon: <FileText className="w-6 h-6 text-amber-400" />,
      title: 'WHOIS & RDAP Data',
      desc: 'Parses domain registrar, creation date, expiry, name servers, and status flags.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-12 z-10 relative">
      {/* Central Card */}
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-xl text-center space-y-6 shadow-2xl shadow-cyan-950/30">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-400/30 text-cyan-400 mb-2">
          <Globe className="w-10 h-10 animate-pulse" />
        </div>

        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-mono tracking-tight">
          Ready to Analyze
        </h3>

        <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Enter a website domain or URL in the search box above to discover its IP address, DNS records, ISP information, hosting location, and WHOIS registration details.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onSelectSample('google.com')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Try Analyzing <strong className="text-cyan-300">google.com</strong>
          </button>
          <button
            onClick={() => onSelectSample('github.com')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Try Analyzing <strong className="text-emerald-300">github.com</strong>
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feat, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/30 backdrop-blur-xl transition-all space-y-3"
          >
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 w-fit">
              {feat.icon}
            </div>
            <h4 className="font-bold text-slate-100 text-base">{feat.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>

      {/* Bottom Security Note */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 text-center text-xs text-slate-400 font-mono flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        <span>Strictly compliant with public DNS standards & RDAP WHOIS protocols. No aggressive network scanning.</span>
      </div>
    </div>
  );
};
