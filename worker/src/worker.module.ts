import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from './prisma/prisma.module';
import { CrawlProcessor } from './crawl/crawl.processor';
import { CrawlerService } from './crawl/crawler.service';
import { SitemapService } from './sitemaps/sitemap.service';
import { S3Service } from './sitemaps/s3.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../server/.env',
    }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
      },
    }),
    BullModule.registerQueue({
      name: 'crawl',
    }),
    PrismaModule,
  ],
  providers: [
    CrawlProcessor,
    CrawlerService,
    SitemapService,
    S3Service,
  ],
})
export class WorkerModule {}
