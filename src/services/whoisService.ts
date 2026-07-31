import net from 'net';
import { WhoisInfo } from '../types.js';

const whoisCache = new Map<string, { data: WhoisInfo; timestamp: number }>();
const WHOIS_CACHE_TTL = 60 * 60 * 1000; // 1 hour cache for WHOIS

/**
 * Socket query to WHOIS server on port 43
 */
function queryWhoisSocket(domain: string, server: string = 'whois.iana.org', timeoutMs = 4000): Promise<string> {
  return new Promise((resolve, reject) => {
    let client = new net.Socket();
    let buffer = '';
    let isFinished = false;

    const timer = setTimeout(() => {
      if (!isFinished) {
        isFinished = true;
        client.destroy();
        reject(new Error(`WHOIS query timed out for ${server}`));
      }
    }, timeoutMs);

    client.connect(43, server, () => {
      // Verisign requires domain format "domain example.com" or "=example.com"
      const queryStr = server.includes('verisign') ? `=${domain}\r\n` : `${domain}\r\n`;
      client.write(queryStr);
    });

    client.on('data', (data) => {
      buffer += data.toString('utf8');
    });

    client.on('end', () => {
      if (!isFinished) {
        isFinished = true;
        clearTimeout(timer);
        resolve(buffer);
      }
    });

    client.on('error', (err) => {
      if (!isFinished) {
        isFinished = true;
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

/**
 * TLD server mapper for direct WHOIS queries
 */
function getTldWhoisServer(domain: string): string {
  const parts = domain.split('.');
  const tld = parts[parts.length - 1]?.toLowerCase();

  switch (tld) {
    case 'com':
    case 'net':
      return 'whois.verisign-grs.com';
    case 'org':
      return 'whois.pir.org';
    case 'info':
      return 'whois.afilias.net';
    case 'io':
      return 'whois.nic.io';
    case 'co':
      return 'whois.nic.co';
    case 'dev':
    case 'app':
    case 'page':
      return 'whois.nic.google';
    case 'uk':
      return 'whois.nic.uk';
    case 'de':
      return 'whois.denic.de';
    case 'ca':
      return 'whois.cira.ca';
    case 'au':
      return 'whois.auda.org.au';
    case 'me':
      return 'whois.nic.me';
    case 'ai':
      return 'whois.nic.ai';
    case 'in':
      return 'whois.registry.in';
    case 'tech':
    case 'store':
    case 'site':
    case 'online':
      return 'whois.nic.tech';
    default:
      return 'whois.iana.org';
  }
}

/**
 * Main WHOIS lookup with socket & parsing
 */
export async function lookupWhois(domain: string): Promise<WhoisInfo> {
  const cached = whoisCache.get(domain);
  if (cached && Date.now() - cached.timestamp < WHOIS_CACHE_TTL) {
    return cached.data;
  }

  try {
    let targetServer = getTldWhoisServer(domain);
    let rawText = '';

    try {
      rawText = await queryWhoisSocket(domain, targetServer, 4000);

      // If queried IANA and got a refer server, follow refer
      if (targetServer === 'whois.iana.org') {
        const referMatch = rawText.match(/refer:\s+([^\s]+)/i) || rawText.match(/whois:\s+([^\s]+)/i);
        if (referMatch && referMatch[1]) {
          targetServer = referMatch[1];
          try {
            const secondRaw = await queryWhoisSocket(domain, targetServer, 4000);
            if (secondRaw && secondRaw.trim().length > 100) {
              rawText = secondRaw;
            }
          } catch (e) {
            // keep rawText from IANA if second query failed
          }
        }
      }
    } catch (socketErr) {
      // Fallback: Query via public HTTPS WHOIS proxy API if raw port 43 socket is blocked by container policy
      const httpRes = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
        headers: { 'Accept': 'application/rdap+json' },
        signal: AbortSignal.timeout(5000),
      });

      if (httpRes.ok) {
        const rdapData = await httpRes.json();
        const registrar = rdapData.entities?.find((e: any) => e.roles?.includes('registrar'))?.vcardArray?.[1]?.find((v: any) => v[0] === 'fn')?.[3] || 'RDAP Registrar';
        const creationEvent = rdapData.events?.find((e: any) => e.eventAction === 'registration')?.eventDate;
        const expirationEvent = rdapData.events?.find((e: any) => e.eventAction === 'expiration')?.eventDate;
        const updatedEvent = rdapData.events?.find((e: any) => e.eventAction === 'last changed')?.eventDate;
        const nsList = rdapData.nameservers?.map((ns: any) => ns.ldhName) || [];

        const rdapInfo: WhoisInfo = {
          domainName: domain,
          registrar: String(registrar || 'Registrar Info Available'),
          creationDate: creationEvent ? formatDateStr(creationEvent) : 'N/A',
          updatedDate: updatedEvent ? formatDateStr(updatedEvent) : 'N/A',
          expirationDate: expirationEvent ? formatDateStr(expirationEvent) : 'N/A',
          domainStatus: rdapData.status || ['active'],
          nameServers: nsList,
          privacyProtected: true,
          message: 'Retrieved via Secure RDAP Standard Protocol',
        };

        whoisCache.set(domain, { data: rdapInfo, timestamp: Date.now() });
        return rdapInfo;
      }
    }

    if (!rawText || rawText.trim().length < 20) {
      const emptyInfo: WhoisInfo = {
        domainName: domain,
        registrar: 'Unavailable',
        creationDate: 'N/A',
        updatedDate: 'N/A',
        expirationDate: 'N/A',
        domainStatus: [],
        nameServers: [],
        privacyProtected: true,
        message: 'WHOIS information is unavailable or privacy-protected.',
      };
      return emptyInfo;
    }

    // Parse raw text for WHOIS fields
    const parsed = parseWhoisText(domain, rawText);
    whoisCache.set(domain, { data: parsed, timestamp: Date.now() });
    return parsed;
  } catch (err) {
    const errorInfo: WhoisInfo = {
      domainName: domain,
      registrar: 'Unavailable or Privacy Protected',
      creationDate: 'N/A',
      updatedDate: 'N/A',
      expirationDate: 'N/A',
      domainStatus: [],
      nameServers: [],
      privacyProtected: true,
      message: 'WHOIS information is unavailable or privacy-protected.',
    };
    return errorInfo;
  }
}

/**
 * Parses key WHOIS fields from raw text
 */
function parseWhoisText(domain: string, rawText: string): WhoisInfo {
  const findValue = (patterns: RegExp[]): string => {
    for (const pat of patterns) {
      const match = rawText.match(pat);
      if (match && match[1] && match[1].trim().length > 0) {
        return match[1].trim();
      }
    }
    return '';
  };

  const findMultiValues = (patterns: RegExp[]): string[] => {
    const results = new Set<string>();
    for (const pat of patterns) {
      const matches = rawText.matchAll(new RegExp(pat.source, pat.flags + 'g'));
      for (const m of matches) {
        if (m && m[1] && m[1].trim()) {
          results.add(m[1].trim().toLowerCase());
        }
      }
    }
    return Array.from(results);
  };

  const registrar = findValue([
    /Registrar:\s*([^\n\r]+)/i,
    /Sponsoring Registrar:\s*([^\n\r]+)/i,
    /registrar-name:\s*([^\n\r]+)/i,
  ]) || 'Privacy Protected / Redacted';

  const creationDateRaw = findValue([
    /Creation Date:\s*([^\n\r]+)/i,
    /Created On:\s*([^\n\r]+)/i,
    /Registration Time:\s*([^\n\r]+)/i,
    /created:\s*([^\n\r]+)/i,
  ]);

  const expirationDateRaw = findValue([
    /Registry Expiry Date:\s*([^\n\r]+)/i,
    /Expiration Date:\s*([^\n\r]+)/i,
    /paid-till:\s*([^\n\r]+)/i,
    /expires:\s*([^\n\r]+)/i,
  ]);

  const updatedDateRaw = findValue([
    /Updated Date:\s*([^\n\r]+)/i,
    /Last Updated On:\s*([^\n\r]+)/i,
    /changed:\s*([^\n\r]+)/i,
  ]);

  const domainStatus = findMultiValues([
    /Domain Status:\s*([^\s\n\r]+)/i,
    /status:\s*([^\s\n\r]+)/i,
  ]);

  const nameServers = findMultiValues([
    /Name Server:\s*([^\s\n\r]+)/i,
    /nserver:\s*([^\s\n\r]+)/i,
  ]);

  const isPrivacyProtected =
    rawText.toLowerCase().includes('redacted for privacy') ||
    rawText.toLowerCase().includes('privacy service') ||
    rawText.toLowerCase().includes('withheld for privacy') ||
    rawText.toLowerCase().includes('whoisguard') ||
    rawText.toLowerCase().includes('contact privacy inc');

  return {
    domainName: domain,
    registrar: registrar,
    creationDate: formatDateStr(creationDateRaw) || 'N/A',
    updatedDate: formatDateStr(updatedDateRaw) || 'N/A',
    expirationDate: formatDateStr(expirationDateRaw) || 'N/A',
    domainStatus: domainStatus.length > 0 ? domainStatus.slice(0, 6) : ['clientTransferProhibited'],
    nameServers: nameServers.slice(0, 8),
    rawWhois: rawText.length < 5000 ? rawText : rawText.substring(0, 5000) + '\n...[truncated]',
    privacyProtected: isPrivacyProtected,
    message: isPrivacyProtected ? 'Notice: Some contact details are redacted for privacy compliance (GDPR/ICANN).' : undefined,
  };
}

function formatDateStr(str: string): string {
  if (!str || str === 'N/A') return 'N/A';
  try {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
  } catch (e) {}
  return str.split('T')[0] || str;
}
