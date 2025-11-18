import { Injectable, BadRequestException } from '@nestjs/common';
import { URL } from 'url';

export function validateUrl(url: string): void {
  try {
    const urlObj = new URL(url);
    
    // Only allow HTTP and HTTPS protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      throw new BadRequestException('Only HTTP and HTTPS URLs are allowed');
    }

    // Check for private IP addresses (SSRF protection)
    const hostname = urlObj.hostname;
    if (isPrivateIP(hostname)) {
      throw new BadRequestException('Private IP addresses are not allowed');
    }

    // Check for localhost and loopback
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.') || hostname.startsWith('10.')) {
      throw new BadRequestException('Local addresses are not allowed');
    }

  } catch (error) {
    if (error instanceof BadRequestException) {
      throw error;
    }
    throw new BadRequestException('Invalid URL format');
  }
}

export function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    
    // Remove trailing slash for consistency
    if (urlObj.pathname === '/' && urlObj.search === '' && urlObj.hash === '') {
      urlObj.pathname = '';
    }
    
    return urlObj.toString();
  } catch {
    throw new BadRequestException('Invalid URL format');
  }
}

function isPrivateIP(hostname: string): boolean {
  // Check for private IP ranges
  const privateRanges = [
    /^10\./,                    // 10.0.0.0/8
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0/12
    /^192\.168\./,              // 192.168.0.0/16
    /^127\./,                   // 127.0.0.0/8 (loopback)
    /^169\.254\./,              // 169.254.0.0/16 (link-local)
    /^::1$/,                    // IPv6 loopback
    /^fc00:/,                   // IPv6 private
    /^fe80:/,                   // IPv6 link-local
  ];

  return privateRanges.some(range => range.test(hostname));
}
