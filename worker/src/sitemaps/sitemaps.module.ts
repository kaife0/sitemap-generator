import { Module } from '@nestjs/common';
import { SitemapsController } from './sitemaps.controller';
import { SitemapService } from './sitemap.service';
import { S3Service } from './s3.service';

@Module({
  controllers: [SitemapsController],
  providers: [SitemapService, S3Service],
  exports: [SitemapService],
})
export class SitemapsModule {}
