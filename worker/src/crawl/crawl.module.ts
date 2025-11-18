import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { CrawlController } from './crawl.controller';
import { CrawlService } from './crawl.service';
import { CrawlProcessor } from './crawl.processor';
import { CrawlerService } from './crawler.service';
import { SitemapService } from '../sitemaps/sitemap.service';
import { S3Service } from '../sitemaps/s3.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'crawl',
    }),
  ],
  controllers: [CrawlController],
  providers: [CrawlService, CrawlProcessor, CrawlerService, SitemapService, S3Service],
  exports: [CrawlService],
})
export class CrawlModule {}
