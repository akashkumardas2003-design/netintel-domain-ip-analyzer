import dnsPromises from 'dns/promises';
import { DnsInfo, DnsRecord } from '../types.js';

export async function lookupDns(domain: string): Promise<DnsInfo> {
  const dnsInfo: DnsInfo = {
    A: [],
    AAAA: [],
    MX: [],
    NS: [],
    CNAME: [],
    TXT: [],
    SOA: [],
    rawCount: 0,
  };

  const options = { ttl: true };

  // Helper for safe query execution
  const safeResolve = async <T>(fn: () => Promise<T>): Promise<T | null> => {
    try {
      return await fn();
    } catch (err: any) {
      // Ignore ENODATA, ENOTFOUND, EFORMERR, SERVFAIL safely
      return null;
    }
  };

  // Run DNS queries in parallel
  const [aRecords, aaaaRecords, mxRecords, nsRecords, cnameRecords, txtRecords, soaRecord] = await Promise.all([
    safeResolve(() => dnsPromises.resolve4(domain, { ttl: true })),
    safeResolve(() => dnsPromises.resolve6(domain, { ttl: true })),
    safeResolve(() => dnsPromises.resolveMx(domain)),
    safeResolve(() => dnsPromises.resolveNs(domain)),
    safeResolve(() => dnsPromises.resolveCname(domain)),
    safeResolve(() => dnsPromises.resolveTxt(domain)),
    safeResolve(() => dnsPromises.resolveSoa(domain)),
  ]);

  // Process A records
  if (aRecords && Array.isArray(aRecords)) {
    aRecords.forEach((rec) => {
      dnsInfo.A.push({
        type: 'A',
        host: domain,
        value: typeof rec === 'string' ? rec : rec.address,
        ttl: typeof rec === 'object' && rec.ttl ? rec.ttl : 3600,
      });
    });
  }

  // Process AAAA records
  if (aaaaRecords && Array.isArray(aaaaRecords)) {
    aaaaRecords.forEach((rec) => {
      dnsInfo.AAAA.push({
        type: 'AAAA',
        host: domain,
        value: typeof rec === 'string' ? rec : rec.address,
        ttl: typeof rec === 'object' && rec.ttl ? rec.ttl : 3600,
      });
    });
  }

  // Process MX records
  if (mxRecords && Array.isArray(mxRecords)) {
    mxRecords.forEach((rec) => {
      dnsInfo.MX.push({
        type: 'MX',
        host: domain,
        value: rec.exchange,
        priority: rec.priority,
        ttl: 3600,
      });
    });
  }

  // Process NS records
  if (nsRecords && Array.isArray(nsRecords)) {
    nsRecords.forEach((nsHost) => {
      dnsInfo.NS.push({
        type: 'NS',
        host: domain,
        value: nsHost,
        ttl: 86400,
      });
    });
  }

  // Process CNAME records
  if (cnameRecords && Array.isArray(cnameRecords)) {
    cnameRecords.forEach((cnameHost) => {
      dnsInfo.CNAME.push({
        type: 'CNAME',
        host: domain,
        value: cnameHost,
        ttl: 3600,
      });
    });
  }

  // Process TXT records
  if (txtRecords && Array.isArray(txtRecords)) {
    txtRecords.forEach((txtChunks) => {
      const val = Array.isArray(txtChunks) ? txtChunks.join(' ') : String(txtChunks);
      dnsInfo.TXT.push({
        type: 'TXT',
        host: domain,
        value: val,
        ttl: 3600,
      });
    });
  }

  // Process SOA record
  if (soaRecord) {
    dnsInfo.SOA.push({
      type: 'SOA',
      host: domain,
      value: `nsname: ${soaRecord.nsname} | hostmaster: ${soaRecord.hostmaster} | serial: ${soaRecord.serial} | refresh: ${soaRecord.refresh} | retry: ${soaRecord.retry} | expire: ${soaRecord.expire} | minttl: ${soaRecord.minttl}`,
      ttl: soaRecord.minttl || 3600,
    });
  }

  dnsInfo.rawCount =
    dnsInfo.A.length +
    dnsInfo.AAAA.length +
    dnsInfo.MX.length +
    dnsInfo.NS.length +
    dnsInfo.CNAME.length +
    dnsInfo.TXT.length +
    dnsInfo.SOA.length;

  return dnsInfo;
}
