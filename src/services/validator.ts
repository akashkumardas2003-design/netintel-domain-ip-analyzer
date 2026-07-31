export interface NormalizationResult {
  isValid: boolean;
  normalized: string;
  isIp: boolean;
  ipVersion?: 'v4' | 'v6';
  error?: string;
}

export function isIPv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => {
    if (!/^\d+$/.test(p)) return false;
    if (p.length > 1 && p.startsWith('0')) return false;
    const num = parseInt(p, 10);
    return num >= 0 && num <= 255;
  });
}

export function isIPv6(ip: string): boolean {
  if (!ip.includes(':')) return false;
  // Basic IPv6 check
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::$|^::1$|^([0-9a-fA-F]{1,4}:){1,7}:$|^:([0-9a-fA-F]{1,4}:){1,7}$|^([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}$/;
  return ipv6Regex.test(ip);
}

/**
 * Normalizes a website URL or domain name.
 * Example inputs:
 *  - "https://www.example.com/path?arg=1" -> "example.com"
 *  - "http://sub.domain.org:8080" -> "sub.domain.org"
 *  - "93.184.216.34" -> "93.184.216.34"
 */
export function normalizeInput(rawInput: string): NormalizationResult {
  if (!rawInput || typeof rawInput !== 'string') {
    return {
      isValid: false,
      normalized: '',
      isIp: false,
      error: 'Please enter a valid website URL or domain name.',
    };
  }

  let cleaned = rawInput.trim();

  if (cleaned.length === 0) {
    return {
      isValid: false,
      normalized: '',
      isIp: false,
      error: 'Please enter a valid website URL or domain name.',
    };
  }

  // Remove protocol if present
  if (cleaned.toLowerCase().startsWith('http://')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.toLowerCase().startsWith('https://')) {
    cleaned = cleaned.substring(8);
  }

  // Remove path, query string, or hash
  const firstSlashIndex = cleaned.search(/[\/\?\#]/);
  if (firstSlashIndex !== -1) {
    cleaned = cleaned.substring(0, firstSlashIndex);
  }

  // Strip port number if present (e.g., example.com:8080 or 127.0.0.1:80)
  if (cleaned.startsWith('[') && cleaned.includes(']')) {
    cleaned = cleaned.substring(1, cleaned.indexOf(']'));
  } else if (cleaned.includes(':') && !cleaned.includes('::')) {
    const parts = cleaned.split(':');
    cleaned = parts[0];
  }

  // Convert to lowercase
  cleaned = cleaned.toLowerCase();

  // Strip 'www.' prefix if user entered www.example.com
  if (cleaned.startsWith('www.') && cleaned.length > 4) {
    cleaned = cleaned.substring(4);
  }

  // Check if it's an IP address
  if (isIPv4(cleaned)) {
    if (isPrivateIp(cleaned)) {
      return {
        isValid: false,
        normalized: cleaned,
        isIp: true,
        error: 'Analysis of private, internal, or loopback IP addresses is restricted.',
      };
    }
    return {
      isValid: true,
      normalized: cleaned,
      isIp: true,
      ipVersion: 'v4',
    };
  }

  if (isIPv6(cleaned)) {
    if (isPrivateIp(cleaned)) {
      return {
        isValid: false,
        normalized: cleaned,
        isIp: true,
        error: 'Analysis of private, internal, or loopback IP addresses is restricted.',
      };
    }
    return {
      isValid: true,
      normalized: cleaned,
      isIp: true,
      ipVersion: 'v6',
    };
  }

  // Check hostname format
  if (cleaned === 'localhost' || cleaned.endsWith('.local') || cleaned.endsWith('.internal')) {
    return {
      isValid: false,
      normalized: cleaned,
      isIp: false,
      error: 'Analysis of internal or local hostnames is restricted.',
    };
  }

  const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-2]{2,63}$/i;
  if (!domainRegex.test(cleaned)) {
    const fallbackRegex = /^[a-z0-9.-]+\.[a-z]{2,}$/i;
    if (!fallbackRegex.test(cleaned)) {
      return {
        isValid: false,
        normalized: cleaned,
        isIp: false,
        error: 'Invalid domain name format. Example: example.com',
      };
    }
  }

  return {
    isValid: true,
    normalized: cleaned,
    isIp: false,
  };
}

function isPrivateIp(ip: string): boolean {
  if (ip === '127.0.0.1' || ip === '::1' || ip === '0.0.0.0') return true;
  if (ip.startsWith('10.')) return true;
  if (ip.startsWith('192.168.')) return true;

  if (ip.startsWith('172.')) {
    const parts = ip.split('.');
    if (parts.length >= 2) {
      const second = parseInt(parts[1], 10);
      if (second >= 16 && second <= 31) return true;
    }
  }

  if (ip.startsWith('169.254.')) return true;

  return false;
}
