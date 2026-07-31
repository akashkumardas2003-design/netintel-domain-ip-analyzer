import React, { useState } from 'react';
import {
  Network,
  Globe,
  Server,
  Building,
  FileText,
  MapPin,
  Check,
  Copy,
  Download,
  Clock,
  Shield,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Search,
  ExternalLink,
  Info,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import { AnalysisResult, DnsRecord } from '../types';

interface ResultsDashboardProps {
  result: AnalysisResult;
  onRefresh: () => void;
  onNewSearch: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  result,
  onRefresh,
  onNewSearch,
}) => {
  const [copiedIp, setCopiedIp] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [dnsSearch, setDnsSearch] = useState('');
  const [activeDnsTab, setActiveDnsTab] = useState<'ALL' | 'A' | 'AAAA' | 'MX' | 'NS' | 'TXT' | 'SOA'>('ALL');
  const [showRawWhois, setShowRawWhois] = useState(false);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    if (label === 'link') {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setCopiedIp(text);
      setTimeout(() => setCopiedIp(null), 2000);
    }
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `netintel-${result.normalizedDomain}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Compile all DNS records into a single list for filtering
  const allDnsRecords: DnsRecord[] = [
    ...result.dns.A,
    ...result.dns.AAAA,
    ...result.dns.MX,
    ...result.dns.NS,
    ...result.dns.CNAME,
    ...result.dns.TXT,
    ...result.dns.SOA,
  ];

  const filteredDnsRecords = allDnsRecords.filter((rec) => {
    const matchesTab = activeDnsTab === 'ALL' || rec.type === activeDnsTab;
    const matchesSearch =
      dnsSearch === '' ||
      rec.type.toLowerCase().includes(dnsSearch.toLowerCase()) ||
      rec.value.toLowerCase().includes(dnsSearch.toLowerCase()) ||
      rec.host.toLowerCase().includes(dnsSearch.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 z-10 relative">
      {/* Top Banner - Domain Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/80 border border-cyan-500/30 backdrop-blur-xl shadow-2xl shadow-cyan-950/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Title & Domain Info */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                ANALYSIS COMPLETE
              </span>

              {result.cached && (
                <span className="px-2.5 py-0.5 rounded-md bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-xs font-mono">
                  [CACHED RESULT]
                </span>
              )}

              <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                {result.executionTimeMs} ms
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-100 font-mono tracking-tight flex flex-wrap items-center gap-3">
              <Globe className="w-8 h-8 text-cyan-400 flex-shrink-0" />
              <span>{result.normalizedDomain}</span>
              <a
                href={`https://${result.normalizedDomain}`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-cyan-300 text-sm font-sans flex items-center gap-1 underline underline-offset-4"
                title="Open domain in new tab"
              >
                visit <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </h2>

            <p className="text-sm text-slate-300 font-mono flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>Primary IP: <strong className="text-emerald-400">{result.ipAddresses.primaryIp}</strong></span>
              <span>•</span>
              <span>Analyzed: {new Date(result.analyzedAt).toLocaleTimeString()}</span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onRefresh}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium font-mono transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              Re-Analyze
            </button>

            <button
              onClick={() => handleCopy(window.location.href, 'link')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium font-mono transition-all cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
              {copiedLink ? 'Copied Link!' : 'Share'}
            </button>

            <button
              onClick={handleExportJson}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-medium font-mono transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>

            <button
              onClick={onNewSearch}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-bold font-mono shadow-md shadow-cyan-500/20 transition-all cursor-pointer"
            >
              New Search
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* CARD 1: IP Address Card */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl shadow-xl transition-all space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                <Network className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-base">IP Addresses</h3>
                <p className="text-xs text-slate-400 font-mono">IPv4 & IPv6 Resolution</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-mono">
              {result.ipAddresses.ipv4.length + result.ipAddresses.ipv6.length} Found
            </span>
          </div>

          {/* IPv4 List */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">IPv4 Addresses</div>
            {result.ipAddresses.ipv4.length > 0 ? (
              <div className="space-y-1.5">
                {result.ipAddresses.ipv4.map((ip) => (
                  <div key={ip} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 font-mono text-sm text-emerald-300">
                    <span className="truncate">{ip}</span>
                    <button
                      onClick={() => handleCopy(ip, ip)}
                      className="p-1 text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                      title="Copy IPv4 address"
                    >
                      {copiedIp === ip ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-mono italic">No IPv4 addresses resolved.</p>
            )}
          </div>

          {/* IPv6 List */}
          <div className="space-y-2 pt-2 border-t border-slate-800/60">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">IPv6 Addresses</div>
            {result.ipAddresses.ipv6.length > 0 ? (
              <div className="space-y-1.5">
                {result.ipAddresses.ipv6.map((ip) => (
                  <div key={ip} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 font-mono text-xs text-cyan-300">
                    <span className="truncate max-w-[200px]" title={ip}>{ip}</span>
                    <button
                      onClick={() => handleCopy(ip, ip)}
                      className="p-1 text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                      title="Copy IPv6 address"
                    >
                      {copiedIp === ip ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-mono italic">No IPv6 addresses resolved.</p>
            )}
          </div>
        </div>

        {/* CARD 2: Hosting Location Card */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl shadow-xl transition-all space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500/30 text-emerald-400">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-base">Hosting Location</h3>
                <p className="text-xs text-slate-400 font-mono">Server Geolocation</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-[11px] text-emerald-300 font-mono font-bold">
              {result.hosting.countryCode}
            </span>
          </div>

          <div className="space-y-2.5 text-sm font-mono">
            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Country:</span>
              <span className="text-slate-100 font-semibold">{result.hosting.country} ({result.hosting.countryCode})</span>
            </div>

            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Region:</span>
              <span className="text-slate-200">{result.hosting.region}</span>
            </div>

            <div className="flex justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">City:</span>
              <span className="text-slate-200">{result.hosting.city}</span>
            </div>

            {result.hosting.lat && result.hosting.lon && (
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Coordinates:</span>
                <span className="text-cyan-300">{result.hosting.lat}, {result.hosting.lon}</span>
              </div>
            )}

            {result.hosting.timezone && (
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Timezone:</span>
                <span className="text-slate-300">{result.hosting.timezone}</span>
              </div>
            )}
          </div>

          <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2 leading-relaxed">
            <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
            <span>{result.hosting.disclaimer}</span>
          </div>
        </div>

        {/* CARD 3: ISP & ASN Details Card */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 backdrop-blur-xl shadow-xl transition-all space-y-4 md:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-950 border border-indigo-500/30 text-indigo-400">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-base">ISP & ASN</h3>
                <p className="text-xs text-slate-400 font-mono">Autonomous System & Network Operator</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-500/40 text-[11px] text-indigo-300 font-mono">
              {result.isp.asn}
            </span>
          </div>

          <div className="space-y-2.5 text-sm font-mono">
            <div className="space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-wider">ISP Name</span>
              <p className="text-slate-100 font-semibold text-base bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 truncate">
                {result.isp.ispName}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-400 uppercase tracking-wider">Organization</span>
              <p className="text-slate-200 text-sm bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 truncate">
                {result.isp.organization}
              </p>
            </div>

            <div className="flex justify-between py-1 border-b border-slate-800/60 text-xs">
              <span className="text-slate-400">Autonomous System:</span>
              <span className="text-cyan-300 font-semibold">{result.isp.asName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 4: DNS Information Section */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-500/30 text-cyan-400">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100">DNS Records Information</h3>
              <p className="text-xs text-slate-400 font-mono">
                Authoritative zone records parsed for {result.normalizedDomain}
              </p>
            </div>
          </div>

          {/* Search filter for DNS */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={dnsSearch}
              onChange={(e) => setDnsSearch(e.target.value)}
              placeholder="Search DNS records..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* DNS Type Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-800 pb-3">
          {(['ALL', 'A', 'AAAA', 'MX', 'NS', 'TXT', 'SOA'] as const).map((tab) => {
            const count =
              tab === 'ALL'
                ? result.dns.rawCount
                : result.dns[tab as keyof typeof result.dns] && Array.isArray(result.dns[tab as keyof typeof result.dns])
                ? (result.dns[tab as keyof typeof result.dns] as DnsRecord[]).length
                : 0;

            return (
              <button
                key={tab}
                onClick={() => setActiveDnsTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                  activeDnsTab === tab
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        {/* DNS Records Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/90">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase text-[11px] tracking-wider">
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Host</th>
                <th className="py-3 px-4">Value</th>
                <th className="py-3 px-4">TTL</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredDnsRecords.length > 0 ? (
                filteredDnsRecords.map((rec, i) => (
                  <tr key={i} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                          rec.type === 'A'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                            : rec.type === 'AAAA'
                            ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
                            : rec.type === 'MX'
                            ? 'bg-indigo-950 text-indigo-300 border-indigo-500/40'
                            : rec.type === 'NS'
                            ? 'bg-amber-950 text-amber-300 border-amber-500/40'
                            : 'bg-slate-800 text-slate-200 border-slate-700'
                        }`}
                      >
                        {rec.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{rec.host}</td>
                    <td className="py-3 px-4 text-slate-100 font-semibold break-all max-w-md">
                      {rec.priority !== undefined && <span className="text-cyan-400 mr-2">[Priority: {rec.priority}]</span>}
                      {rec.value}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{rec.ttl ? `${rec.ttl}s` : '3600s'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleCopy(rec.value, `dns-${i}`)}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                        title="Copy record value"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-mono text-sm">
                    No records found for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CARD 5: WHOIS Information Section */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-950 border border-amber-500/30 text-amber-400">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-100">WHOIS Domain Registration Details</h3>
              <p className="text-xs text-slate-400 font-mono">
                Registration lifecycle & registrar ownership meta
              </p>
            </div>
          </div>

          {result.whois && (
            <button
              onClick={() => setShowRawWhois(!showRawWhois)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono transition-all cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              {showRawWhois ? 'Hide Raw WHOIS Text' : 'View Raw WHOIS Log'}
              {showRawWhois ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {result.whois ? (
          <div className="space-y-6">
            {/* Key Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase tracking-wider text-[10px]">Registrar</span>
                <p className="text-slate-100 font-bold text-sm truncate">{result.whois.registrar}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase tracking-wider text-[10px]">Created Date</span>
                <p className="text-emerald-300 font-bold text-sm">{result.whois.creationDate}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase tracking-wider text-[10px]">Updated Date</span>
                <p className="text-cyan-300 font-bold text-sm">{result.whois.updatedDate}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase tracking-wider text-[10px]">Expiration Date</span>
                <p className="text-amber-300 font-bold text-sm">{result.whois.expirationDate}</p>
              </div>
            </div>

            {/* Name Servers & Domain Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
              {/* Name Servers */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Authoritative Name Servers</span>
                {result.whois.nameServers.length > 0 ? (
                  <div className="space-y-1">
                    {result.whois.nameServers.map((ns, idx) => (
                      <div key={idx} className="text-slate-200 bg-slate-900/80 p-2 rounded border border-slate-800/80 flex items-center gap-2">
                        <Server className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{ns}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Name server list unavailable in WHOIS output.</p>
                )}
              </div>

              {/* Status Flags */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Domain Status Flags</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.whois.domainStatus.map((st, idx) => (
                    <span key={idx} className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                      {st}
                    </span>
                  ))}
                </div>

                {result.whois.privacyProtected && (
                  <div className="mt-3 p-2.5 rounded-lg bg-amber-950/60 border border-amber-500/30 text-amber-200 text-[11px] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span>WHOIS details are privacy-protected or redacted for GDPR/ICANN compliance.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Raw WHOIS Text Modal / Collapsible */}
            {showRawWhois && result.whois.rawWhois && (
              <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                  <span>Raw WHOIS Socket Output Log:</span>
                  <button
                    onClick={() => handleCopy(result.whois?.rawWhois || '', 'rawwhois')}
                    className="flex items-center gap-1 text-slate-400 hover:text-slate-200"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Log
                  </button>
                </div>
                <pre className="p-3 bg-black/80 rounded-lg text-slate-300 font-mono text-[11px] leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap">
                  {result.whois.rawWhois}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-950/80 border border-slate-800 text-center font-mono text-xs text-slate-400">
            WHOIS information is unavailable or privacy-protected for this domain.
          </div>
        )}
      </div>
    </div>
  );
};
