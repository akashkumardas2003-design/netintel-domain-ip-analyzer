import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dnsPromises from 'dns/promises';
import { normalizeInput } from './src/services/validator.js';
import { lookupDns } from './src/services/dnsService.js';
import { lookupIpDetails } from './src/services/ipService.js';
import { lookupWhois } from './src/services/whoisService.js';
import { AnalysisResult } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';

const app = express();
app.use(express.json());

// In-memory cache for domain analysis
const analysisCache = new Map<string, { data: AnalysisResult; timestamp: number }>();
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes cache

// ---------------------------------------------------------------------------
// REST API ENDPOINTS
// ---------------------------------------------------------------------------

// 1. Full Website Analysis: POST /api/analyze
app.post('/api/analyze', async (req: Request, res: Response) => {
  const startTime = Date.now();
  const rawInput = req.body?.url || req.body?.domain || req.body?.input;

  // Input validation & normalization
  const normalized = normalizeInput(rawInput);
  if (!normalized.isValid) {
    return res.status(400).json({
      success: false,
      error: normalized.error || 'Invalid domain or URL provided.',
    });
  }

  const target = normalized.normalized;

  // Check cache
  const cachedEntry = analysisCache.get(target);
  if (cachedEntry && Date.now() - cachedEntry.timestamp < CACHE_DURATION_MS) {
    return res.json({
      ...cachedEntry.data,
      cached: true,
      executionTimeMs: Date.now() - startTime,
    });
  }

  try {
    let ipv4List: string[] = [];
    let ipv6List: string[] = [];

    if (normalized.isIp) {
      if (normalized.ipVersion === 'v4') {
        ipv4List.push(target);
      } else {
        ipv6List.push(target);
      }
    } else {
      // Resolve IPv4 & IPv6 addresses
      try {
        const aRes = await dnsPromises.resolve4(target);
        if (Array.isArray(aRes)) ipv4List = aRes;
      } catch (e) {
        // Safe fail
      }

      try {
        const aaaaRes = await dnsPromises.resolve6(target);
        if (Array.isArray(aaaaRes)) ipv6List = aaaaRes;
      } catch (e) {
        // Safe fail
      }
    }

    // Check if at least one IP was found or if domain resolved
    if (ipv4List.length === 0 && ipv6List.length === 0) {
      return res.status(404).json({
        success: false,
        error: `Could not resolve IP address for domain '${target}'. Please verify the domain exists and is active.`,
      });
    }

    const primaryIp = ipv4List[0] || ipv6List[0] || target;

    // Parallel execution for DNS, IP/ISP/Geo, and WHOIS
    const [dnsData, ipData, whoisData] = await Promise.all([
      normalized.isIp
        ? Promise.resolve({
            A: [],
            AAAA: [],
            MX: [],
            NS: [],
            CNAME: [],
            TXT: [],
            SOA: [],
            rawCount: 0,
          })
        : lookupDns(target),
      lookupIpDetails(primaryIp),
      normalized.isIp ? Promise.resolve(undefined) : lookupWhois(target),
    ]);

    const result: AnalysisResult = {
      success: true,
      normalizedDomain: target,
      originalInput: String(rawInput),
      analyzedAt: new Date().toISOString(),
      ipAddresses: {
        ipv4: ipv4List,
        ipv6: ipv6List,
        primaryIp: primaryIp,
      },
      dns: dnsData,
      isp: ipData.isp,
      hosting: ipData.hosting,
      whois: whoisData,
      executionTimeMs: Date.now() - startTime,
    };

    // Store in cache
    analysisCache.set(target, { data: result, timestamp: Date.now() });

    return res.json(result);
  } catch (err: any) {
    console.error(`Analysis failed for ${target}:`, err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred during network analysis. Please try again later.',
    });
  }
});

// 2. GET /api/dns?domain=example.com
app.get('/api/dns', async (req: Request, res: Response) => {
  const domainRaw = req.query.domain as string;
  const normalized = normalizeInput(domainRaw);

  if (!normalized.isValid || normalized.isIp) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid domain name for DNS lookup.',
    });
  }

  try {
    const dnsData = await lookupDns(normalized.normalized);
    return res.json({
      success: true,
      domain: normalized.normalized,
      records: dnsData,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'Unable to retrieve DNS records for this domain.',
    });
  }
});

// 3. GET /api/whois?domain=example.com
app.get('/api/whois', async (req: Request, res: Response) => {
  const domainRaw = req.query.domain as string;
  const normalized = normalizeInput(domainRaw);

  if (!normalized.isValid || normalized.isIp) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid domain name for WHOIS lookup.',
    });
  }

  try {
    const whoisData = await lookupWhois(normalized.normalized);
    return res.json({
      success: true,
      domain: normalized.normalized,
      whois: whoisData,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'WHOIS lookup failed or server was unreachable.',
    });
  }
});

// 4. GET /api/ip?ip=93.184.216.34
app.get('/api/ip', async (req: Request, res: Response) => {
  const ipRaw = req.query.ip as string;
  const normalized = normalizeInput(ipRaw);

  if (!normalized.isValid || !normalized.isIp) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid IPv4 or IPv6 address.',
    });
  }

  try {
    const ipDetails = await lookupIpDetails(normalized.normalized);
    return res.json({
      success: true,
      ip: normalized.normalized,
      isp: ipDetails.isp,
      hosting: ipDetails.hosting,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve IP geolocation and ISP details.',
    });
  }
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'NetIntel Domain & IP Analyzer API',
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

// ---------------------------------------------------------------------------
// VITE MIDDLEWARE & STATIC SERVING
// ---------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`⚡ NetIntel Server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
