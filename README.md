# NetIntel - Website IP, DNS, ISP & WHOIS Lookup Application

NetIntel is a modern, responsive cybersecurity and network diagnostic web application that allows users to enter any website URL or domain name and retrieve comprehensive technical intelligence regarding IP addresses, authoritative DNS records, ISP and Autonomous System (ASN) data, hosting country/geolocation, and WHOIS registration details.

---

## 🌟 Key Features

1. **Domain & URL Normalization**: Automatically strips protocols (`http://`, `https://`), `www.`, path trailing slashes, port numbers, and query strings to extract the clean target domain or IP.
2. **IP Address Resolution**: Resolves all IPv4 and IPv6 records associated with the domain.
3. **Authoritative DNS Record Inspector**: Queries `A`, `AAAA`, `MX`, `NS`, `CNAME`, `TXT`, and `SOA` records with host, TTL, priorities, and search filtering.
4. **ISP & Autonomous System (ASN)**: Displays ISP operator name, organization, ASN, and AS title.
5. **Hosting Geolocation**: Identifies hosting country, country code, region, city, and coordinates with approximate IP location disclaimers.
6. **WHOIS & RDAP Lookup**: Queries registrar, creation date, updated date, expiration date, name servers, domain status, and GDPR privacy redaction statuses.
7. **Animated Network Background**: Interactive HTML5 Canvas featuring particle nodes, pulsing vector links, and traveling data packets with full `prefers-reduced-motion` support.
8. **Sequential Animated Search Experience**: Real-time status updates showing network query progression ("Resolving domain...", "Querying DNS...", "Parsing WHOIS...").
9. **Cybersecurity Dashboard**: Clean dark glassmorphism layout, JSON export, shareable link generator, and copy-to-clipboard actions.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons, HTML5 Canvas.
- **Backend REST API**: Node.js, Express, `dns/promises`, Port 43 Socket WHOIS, RDAP API, IP Geolocation Services.
- **Build & Server**: Vite, `esbuild`, `tsx`.

---

## 📁 Project Structure

```text
website-network-analyzer/
├── server.ts                 # Express REST API & Vite static middleware
├── src/
│   ├── main.tsx              # React DOM entry point
│   ├── App.tsx               # Primary application state manager
│   ├── types.ts              # Shared TypeScript interfaces
│   ├── index.css             # Tailwind CSS imports
│   ├── components/
│   │   ├── Navbar.tsx        # Responsive header with mobile drawer
│   │   ├── NetworkBackground.tsx # HTML5 Canvas animated network mesh
│   │   ├── HeroSection.tsx   # Domain input bar & live normalization preview
│   │   ├── SearchExperience.tsx # Sequential animated status loader
│   │   ├── ResultsDashboard.tsx # Responsive 5-card diagnostic dashboard
│   │   ├── EmptyState.tsx    # Welcome state & sample quick triggers
│   │   ├── AboutModal.tsx    # Platform architecture overview
│   │   ├── ContactModal.tsx  # Support & feedback form
│   │   └── Footer.tsx        # Technology badges & security notice
│   └── services/
│       ├── validator.ts      # Domain normalization & SSRF protection
│       ├── dnsService.ts     # Parallel DNS record resolution
│       ├── ipService.ts      # Geolocation & ISP lookup with caching
│       └── whoisService.ts   # Port 43 socket WHOIS & RDAP parser
├── .env.example              # Environment variables template
├── metadata.json             # AI Studio metadata configuration
├── package.json              # Project dependencies & scripts
└── README.md                 # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation & Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/example/website-network-analyzer.git
   cd website-network-analyzer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## 📡 REST API Documentation

### 1. Full Website Analysis
**Endpoint**: `POST /api/analyze`

**Request Body**:
```json
{
  "url": "example.com"
}
```

**Response**:
```json
{
  "success": true,
  "normalizedDomain": "example.com",
  "originalInput": "example.com",
  "analyzedAt": "2026-07-29T23:14:00.000Z",
  "ipAddresses": {
    "ipv4": ["93.184.216.34"],
    "ipv6": ["2606:2800:220:1:248:1893:25c8:1946"],
    "primaryIp": "93.184.216.34"
  },
  "dns": {
    "A": [{ "type": "A", "host": "example.com", "value": "93.184.216.34", "ttl": 3600 }],
    "MX": [],
    "NS": [{ "type": "NS", "host": "example.com", "value": "a.iana-servers.net", "ttl": 86400 }]
  },
  "isp": {
    "ispName": "EDGECAST",
    "organization": "Verizon Digital Media Services",
    "asn": "AS15133"
  },
  "hosting": {
    "country": "United States",
    "countryCode": "US",
    "region": "California",
    "city": "Los Angeles"
  },
  "whois": {
    "registrar": "RESERVED-Internet Assigned Numbers Authority",
    "creationDate": "1995-08-14",
    "expirationDate": "2026-08-13"
  },
  "executionTimeMs": 142
}
```

### 2. DNS Record Lookup
**Endpoint**: `GET /api/dns?domain=example.com`

### 3. WHOIS Registration Query
**Endpoint**: `GET /api/whois?domain=example.com`

### 4. Direct IP Intelligence
**Endpoint**: `GET /api/ip?ip=93.184.216.34`

---

## 🔒 Security & Performance Features

- **SSRF & Loopback Blocking**: Automatically rejects attempts to query private, internal, or loopback IPs (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, `localhost`, etc.).
- **In-Memory Caching**: Implements TTL caching for domain lookups, IP geolocation, and WHOIS text to minimize external API latency and respect public rate limits.
- **Graceful Fault Tolerance**: Missing DNS record types or privacy-redacted WHOIS outputs return structured fallback messages without breaking UI or throwing raw exceptions.
