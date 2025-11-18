import { IsString, IsUrl, IsOptional, IsNumber, IsBoolean, IsArray, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCrawlDto {
  @ApiProperty({
    description: 'Website URL to crawl',
    example: 'https://example.com',
  })
  @IsUrl({}, { message: 'Please provide a valid URL' })
  url: string;

  @ApiProperty({
    description: 'Crawl options',
    required: false,
  })
  @IsOptional()
  @Type(() => CrawlOptionsDto)
  options?: CrawlOptionsDto;
}

export class CrawlOptionsDto {
  @ApiProperty({
    description: 'Maximum crawl depth',
    example: 3,
    minimum: 1,
    maximum: 10,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  maxDepth?: number;

  @ApiProperty({
    description: 'Maximum number of pages to crawl',
    example: 1000,
    minimum: 1,
    maximum: 10000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10000)
  maxPages?: number;

  @ApiProperty({
    description: 'Whether to respect robots.txt',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  respectRobotsTxt?: boolean;

  @ApiProperty({
    description: 'URL patterns to exclude',
    example: ['/admin', '/api'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludePatterns?: string[];

  @ApiProperty({
    description: 'URL patterns to include (if specified, only these will be crawled)',
    example: ['/blog', '/products'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includePatterns?: string[];

  @ApiProperty({
    description: 'User agent string',
    example: 'SwiftSitemap/1.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiProperty({
    description: 'Delay between requests in milliseconds',
    example: 1000,
    minimum: 100,
    maximum: 10000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(100)
  @Max(10000)
  delay?: number;

  @ApiProperty({
    description: 'Request timeout in milliseconds',
    example: 30000,
    minimum: 5000,
    maximum: 120000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(5000)
  @Max(120000)
  timeout?: number;

  @ApiProperty({
    description: 'Use Playwright for JavaScript-heavy sites',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  usePlaywright?: boolean;
}
