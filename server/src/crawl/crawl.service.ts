import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCrawlDto } from './dto/create-crawl.dto';
import { validateUrl, normalizeUrl } from './utils/url-validation';

@Injectable()
export class CrawlService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('crawl') private readonly crawlQueue: Queue,
  ) {}

  async createCrawl(createCrawlDto: CreateCrawlDto, userId?: string) {
    const { url, options = {} } = createCrawlDto;

    // Validate and normalize URL
    const normalizedUrl = normalizeUrl(url);
    validateUrl(normalizedUrl);

    // Create sitemap record
    const sitemap = await this.prisma.sitemap.create({
      data: {
        userId,
        url: normalizedUrl,
        options: {
          maxDepth: options.maxDepth || 3,
          maxPages: options.maxPages || 1000,
          respectRobotsTxt: options.respectRobotsTxt !== false,
          excludePatterns: options.excludePatterns || [],
          includePatterns: options.includePatterns || [],
          userAgent: options.userAgent || 'SwiftSitemap/1.0',
          delay: options.delay || 1000,
          timeout: options.timeout || 30000,
          usePlaywright: options.usePlaywright || false,
        },
        status: 'PENDING',
      },
    });

    // Create crawl job
    const crawlJob = await this.prisma.crawlJob.create({
      data: {
        sitemapId: sitemap.id,
        status: 'PENDING',
        progress: 0,
      },
    });

    // Add job to queue
    await this.crawlQueue.add('crawl', {
      sitemapId: sitemap.id,
      jobId: crawlJob.id,
      url: normalizedUrl,
      options: sitemap.options,
    });

    return {
      jobId: crawlJob.id,
      sitemapId: sitemap.id,
      status: 'PENDING',
      message: 'Crawl job started successfully',
    };
  }

  async getCrawlStatus(jobId: string) {
    const crawlJob = await this.prisma.crawlJob.findUnique({
      where: { id: jobId },
      include: {
        sitemap: true,
      },
    });

    if (!crawlJob) {
      throw new NotFoundException('Crawl job not found');
    }

    return {
      jobId: crawlJob.id,
      status: crawlJob.status,
      progress: crawlJob.progress,
      pagesFound: crawlJob.sitemap.pagesCount,
      elapsed: crawlJob.updatedAt.getTime() - crawlJob.createdAt.getTime(),
      logs: crawlJob.logs,
      sitemapId: crawlJob.sitemapId,
    };
  }
}
