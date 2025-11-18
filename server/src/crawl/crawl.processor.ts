import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CrawlerService } from './crawler.service';
import { SitemapService } from '../sitemaps/sitemap.service';
import { S3Service } from '../sitemaps/s3.service';

export interface CrawlJobData {
  sitemapId: string;
  jobId: string;
  url: string;
  options: any;
}

@Processor('crawl')
@Injectable()
export class CrawlProcessor {
  private readonly logger = new Logger(CrawlProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crawlerService: CrawlerService,
    private readonly sitemapService: SitemapService,
    private readonly s3Service: S3Service,
  ) {}

  @Process('crawl')
  async handleCrawl(job: Job<CrawlJobData>) {
    const { sitemapId, jobId, url, options } = job.data;

    try {
      this.logger.log(`Starting crawl job ${jobId} for URL: ${url}`);

      // Update job status
      await this.updateJobStatus(jobId, 'PROCESSING', 0);

      // Start crawling
      const result = await this.crawlerService.crawl(url, options, (progress) => {
        this.updateJobProgress(jobId, progress);
      });

      // Generate sitemap
      const fileKey = await this.sitemapService.generateSitemap(sitemapId, result);

      // Update sitemap record
      await this.prisma.sitemap.update({
        where: { id: sitemapId },
        data: {
          pagesCount: result.pages.length,
          fileKey,
          status: 'COMPLETED',
          finishedAt: new Date(),
        },
      });

      // Update job status
      await this.updateJobStatus(jobId, 'COMPLETED', 100);

      this.logger.log(`Crawl job ${jobId} completed successfully`);

    } catch (error) {
      this.logger.error(`Crawl job ${jobId} failed:`, error);

      // Update job status
      await this.updateJobStatus(jobId, 'FAILED', 0, error.message);

      // Update sitemap status
      await this.prisma.sitemap.update({
        where: { id: sitemapId },
        data: {
          status: 'FAILED',
          finishedAt: new Date(),
        },
      });

      throw error;
    }
  }

  private async updateJobStatus(
    jobId: string,
    status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED',
    progress: number,
    logs?: string,
  ) {
    await this.prisma.crawlJob.update({
      where: { id: jobId },
      data: {
        status,
        progress,
        logs,
        updatedAt: new Date(),
      },
    });
  }

  private async updateJobProgress(jobId: string, progress: number) {
    await this.prisma.crawlJob.update({
      where: { id: jobId },
      data: {
        progress: Math.min(100, Math.max(0, progress)),
        updatedAt: new Date(),
      },
    });
  }
}
