import { HostingInfo, IspInfo } from '../types.js';

interface IpLookupResult {
  isp: IspInfo;
  hosting: HostingInfo;
}

const ipCache = new Map<string, { data: IpLookupResult; timestamp: number }>();
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes cache for IP geolocation

export async function lookupIpDetails(ip: string): Promise<IpLookupResult> {
  // Check cache
  const cached = ipCache.get(ip);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  // Primary API: ip-api.com
  try {
    const res = await fetch(`http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`, {
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.status === 'success') {
        const asParts = (data.as || '').split(' ');
        const asn = asParts[0] || 'Unknown ASN';
        const asName = asParts.slice(1).join(' ') || data.org || data.isp || 'Unknown Autonomous System';

        const result: IpLookupResult = {
          isp: {
            ispName: data.isp || 'Unavailable',
            organization: data.org || data.isp || 'Unavailable',
            asn: asn,
            asName: asName,
            queryIp: data.query || ip,
          },
          hosting: {
            country: data.country || 'Unknown',
            countryCode: data.countryCode || 'XX',
            region: data.regionName || data.region || 'N/A',
            city: data.city || 'N/A',
            zip: data.zip || '',
            lat: data.lat,
            lon: data.lon,
            timezone: data.timezone,
            disclaimer: 'Note: IP-based location is approximate and represents server routing location, not physical tracking of persons.',
          },
        };

        ipCache.set(ip, { data: result, timestamp: Date.now() });
        return result;
      }
    }
  } catch (err) {
    console.warn(`ip-api.com lookup failed for ${ip}:`, err);
  }

  // Fallback API: ipapi.co
  try {
    const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'NetIntel-DomainAnalyzer/1.0' },
    });

    if (res.ok) {
      const data = await res.json();
      if (!data.error) {
        const result: IpLookupResult = {
          isp: {
            ispName: data.org || data.network || 'Unavailable',
            organization: data.org || 'Unavailable',
            asn: data.asn || 'Unknown ASN',
            asName: data.asn || data.org || 'Unknown AS',
            queryIp: ip,
          },
          hosting: {
            country: data.country_name || 'Unknown',
            countryCode: data.country_code || 'XX',
            region: data.region || 'N/A',
            city: data.city || 'N/A',
            zip: data.postal || '',
            lat: data.latitude,
            lon: data.longitude,
            timezone: data.timezone,
            disclaimer: 'Note: IP-based location is approximate and represents server routing location, not physical tracking of persons.',
          },
        };

        ipCache.set(ip, { data: result, timestamp: Date.now() });
        return result;
      }
    }
  } catch (err) {
    console.warn(`ipapi.co fallback lookup failed for ${ip}:`, err);
  }

  // Default fallback if both fail
  const fallbackResult: IpLookupResult = {
    isp: {
      ispName: 'ISP information is not available for this IP address.',
      organization: 'Information unavailable',
      asn: 'N/A',
      asName: 'N/A',
      queryIp: ip,
    },
    hosting: {
      country: 'Unknown Location',
      countryCode: 'XX',
      region: 'N/A',
      city: 'N/A',
      disclaimer: 'Note: IP-based location is approximate and represents server routing location, not physical tracking of persons.',
    },
  };

  return fallbackResult;
}
