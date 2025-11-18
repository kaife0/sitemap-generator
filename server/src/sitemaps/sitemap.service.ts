import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { create } from 'xmlbuilder2';
import { S3Service } from './s3.service';

@Injectable()
export class SitemapService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service,
  ) {}

  async getSitemap(id: string) {
    const sitemap = await this.prisma.sitemap.findUnique({
      where: { id },
      include: {
        crawlJob: true,
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    if (!sitemap) {
      return null;
    }

    return {
      id: sitemap.id,
      url: sitemap.url,
      pagesCount: sitemap.pagesCount,
      status: sitemap.status,
      createdAt: sitemap.createdAt,
      finishedAt: sitemap.finishedAt,
      options: sitemap.options,
      progress: sitemap.crawlJob?.progress || 0,
      jobStatus: sitemap.crawlJob?.status || 'PENDING',
    };
  }

  async generateSitemap(sitemapId: string, crawlResult: any): Promise<string> {
    const sitemap = await this.prisma.sitemap.findUnique({
      where: { id: sitemapId },
    });

    if (!sitemap) {
      throw new NotFoundException('Sitemap not found');
    }

    // Generate XML sitemap
    const xml = this.buildXmlSitemap(crawlResult.pages, sitemap.url);
    
    // Upload to S3/R2
    const fileKey = `sitemaps/${sitemapId}/sitemap.xml`;
    await this.s3Service.uploadFile(fileKey, xml, 'application/xml');

    return fileKey;
  }

  async getDownloadUrl(sitemapId: string): Promise<string | null> {
    const sitemap = await this.prisma.sitemap.findUnique({
      where: { id: sitemapId },
    });

    if (!sitemap || !sitemap.fileKey || sitemap.status !== 'COMPLETED') {
      return null;
    }

    // Generate signed URL (valid for 24 hours)
    return this.s3Service.getSignedUrl(sitemap.fileKey, 24 * 60 * 60);
  }

  async getSitemapXml(sitemapId: string): Promise<string | null> {
    const sitemap = await this.prisma.sitemap.findUnique({
      where: { id: sitemapId },
    });

    if (!sitemap || !sitemap.fileKey || sitemap.status !== 'COMPLETED') {
      return null;
    }

    return this.s3Service.getFileContent(sitemap.fileKey);
  }

  async submitToGoogle(sitemapId: string, userId: string) {
    const sitemap = await this.prisma.sitemap.findUnique({
      where: { id: sitemapId },
    });

    if (!sitemap || sitemap.status !== 'COMPLETED') {
      return {
        success: false,
        error: 'Sitemap not found or not ready',
      };
    }

    // TODO: Implement Google Search Console API integration
    // This would require:
    // 1. User to authenticate with Google OAuth
    // 2. Store Google API credentials
    // 3. Submit sitemap URL to Google Search Console
    
    return {
      success: false,
      error: 'Google Search Console integration not yet implemented',
    };
  }

  private buildXmlSitemap(pages: any[], baseUrl: string): string {
    const root = create({ version: '1.0', encoding: 'UTF-8' })
      .ele('urlset', {
        xmlns: 'http://www.sitemaps.org/schemas/sitemap/0.9',
      });

    pages.forEach(page => {
      const url = root.ele('url');
      url.ele('loc').txt(page.url);
      
      if (page.lastModified) {
        url.ele('lastmod').txt(new Date(page.lastModified).toISOString());
      }
      
      if (page.changeFrequency) {
        url.ele('changefreq').txt(page.changeFrequency);
      }
      
      if (page.priority !== undefined) {
        url.ele('priority').txt(page.priority.toString());
      }
    });

    return root.end({ prettyPrint: true });
  }
}
