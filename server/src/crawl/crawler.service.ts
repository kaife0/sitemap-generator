import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';

export interface CrawlResult {
  pages: Array<{
    url: string;
    title: string;
    lastModified?: string;
    priority?: number;
    changeFrequency?: string;
  }>;
  errors: Array<{
    url: string;
    error: string;
  }>;
}

@Injectable()
export class CrawlerService {
  private readonly logger = new Logger(CrawlerService.name);

  async crawl(
    startUrl: string,
    options: any,
    onProgress?: (progress: number) => void,
  ): Promise<CrawlResult> {
    const visited = new Set<string>();
    const toVisit = [startUrl];
    const pages: CrawlResult['pages'] = [];
    const errors: CrawlResult['errors'] = [];
    const maxDepth = options.maxDepth || 3;
    const maxPages = options.maxPages || 1000;
    const delay = options.delay || 1000;
    const timeout = options.timeout || 30000;

    let currentDepth = 0;
    let processedPages = 0;

    while (toVisit.length > 0 && visited.size < maxPages && currentDepth < maxDepth) {
      const currentBatch = [...toVisit];
      toVisit.length = 0;

      for (const url of currentBatch) {
        if (visited.has(url) || pages.length >= maxPages) {
          continue;
        }

        try {
          visited.add(url);
          const pageData = await this.crawlPage(url, options);
          
          if (pageData) {
            pages.push(pageData);

            // Extract links for next depth level
            if (currentDepth < maxDepth - 1) {
              const links = await this.extractLinks(url, pageData.content, options);
              links.forEach(link => {
                if (!visited.has(link) && !toVisit.includes(link)) {
                  toVisit.push(link);
                }
              });
            }
          }

          processedPages++;
          const progress = Math.min(100, (processedPages / maxPages) * 100);
          onProgress?.(progress);

          // Delay between requests
          if (delay > 0) {
            await new Promise(resolve => setTimeout(resolve, delay));
          }

        } catch (error) {
          errors.push({
            url,
            error: error.message,
          });
          this.logger.warn(`Failed to crawl ${url}: ${error.message}`);
        }
      }

      currentDepth++;
    }

    return { pages, errors };
  }

  private async crawlPage(url: string, options: any) {
    try {
      const response = await axios.get(url, {
        timeout: options.timeout || 30000,
        headers: {
          'User-Agent': options.userAgent || 'SwiftSitemap/1.0',
        },
        maxRedirects: 5,
      });

      const $ = cheerio.load(response.data);
      const title = $('title').text().trim() || 'Untitled';
      
      // Extract last modified from headers or meta tags
      const lastModified = response.headers['last-modified'] || 
                          $('meta[property="article:modified_time"]').attr('content') ||
                          $('meta[name="last-modified"]').attr('content');

      return {
        url,
        title,
        lastModified,
        content: response.data,
        priority: this.calculatePriority(url, options),
        changeFrequency: this.calculateChangeFrequency(url, options),
      };
    } catch (error) {
      throw new Error(`Failed to fetch ${url}: ${error.message}`);
    }
  }

  private async extractLinks(baseUrl: string, html: string, options: any): Promise<string[]> {
    const $ = cheerio.load(html);
    const links: string[] = [];
    const baseUrlObj = new URL(baseUrl);

    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');
      if (!href) return;

      try {
        const absoluteUrl = new URL(href, baseUrl).href;
        
        // Only include same-domain links
        if (new URL(absoluteUrl).hostname === baseUrlObj.hostname) {
          // Check exclude patterns
          if (this.matchesPatterns(absoluteUrl, options.excludePatterns)) {
            return;
          }

          // Check include patterns (if specified)
          if (options.includePatterns && options.includePatterns.length > 0) {
            if (!this.matchesPatterns(absoluteUrl, options.includePatterns)) {
              return;
            }
          }

          links.push(absoluteUrl);
        }
      } catch (error) {
        // Invalid URL, skip
      }
    });

    return [...new Set(links)]; // Remove duplicates
  }

  private matchesPatterns(url: string, patterns: string[]): boolean {
    if (!patterns || patterns.length === 0) return false;
    
    return patterns.some(pattern => {
      try {
        const regex = new RegExp(pattern);
        return regex.test(url);
      } catch {
        return url.includes(pattern);
      }
    });
  }

  private calculatePriority(url: string, options: any): number {
    // Simple priority calculation based on URL depth
    const depth = (url.match(/\//g) || []).length - 2; // Subtract 2 for protocol and domain
    return Math.max(0.1, Math.min(1.0, 1.0 - (depth * 0.1)));
  }

  private calculateChangeFrequency(url: string, options: any): string {
    // Simple change frequency calculation
    if (url.endsWith('/') || url === options.startUrl) {
      return 'daily';
    } else if (url.includes('/blog/') || url.includes('/news/')) {
      return 'weekly';
    } else {
      return 'monthly';
    }
  }
}
