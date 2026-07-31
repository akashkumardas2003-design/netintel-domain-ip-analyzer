export interface DnsRecord {
  type: 'A' | 'AAAA' | 'MX' | 'NS' | 'CNAME' | 'TXT' | 'SOA';
  host: string;
  value: string;
  ttl?: number;
  priority?: number;
}

export interface DnsInfo {
  A: DnsRecord[];
  AAAA: DnsRecord[];
  MX: DnsRecord[];
  NS: DnsRecord[];
  CNAME: DnsRecord[];
  TXT: DnsRecord[];
  SOA: DnsRecord[];
  rawCount: number;
}

export interface IspInfo {
  ispName: string;
  organization: string;
  asn: string;
  asName: string;
  ipRange?: string;
  queryIp?: string;
}

export interface HostingInfo {
  country: string;
  countryCode: string;
  region: string;
  city: string;
  zip?: string;
  lat?: number;
  lon?: number;
  timezone?: string;
  disclaimer: string;
}

export interface WhoisInfo {
  domainName: string;
  registrar: string;
  creationDate: string;
  updatedDate: string;
  expirationDate: string;
  domainStatus: string[];
  nameServers: string[];
  rawWhois?: string;
  privacyProtected: boolean;
  message?: string;
}

export interface IpAddressInfo {
  ipv4: string[];
  ipv6: string[];
  primaryIp: string;
}

export interface AnalysisResult {
  success: boolean;
  normalizedDomain: string;
  originalInput: string;
  analyzedAt: string;
  ipAddresses: IpAddressInfo;
  dns: DnsInfo;
  isp: IspInfo;
  hosting: HostingInfo;
  whois?: WhoisInfo;
  cached?: boolean;
  executionTimeMs: number;
  error?: string;
}

export interface SearchProgressStep {
  id: string;
  message: string;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
}
