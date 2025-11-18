import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CrawlService } from './crawl.service';
import { CreateCrawlDto } from './dto/create-crawl.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('crawl')
@Controller('crawl')
export class CrawlController {
  constructor(private readonly crawlService: CrawlService) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Start a new crawl job' })
  @ApiResponse({ status: 201, description: 'Crawl job started successfully' })
  @ApiResponse({ status: 400, description: 'Invalid URL or options' })
  async createCrawl(@Body() createCrawlDto: CreateCrawlDto) {
    return this.crawlService.createCrawl(createCrawlDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('authenticated')
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start a new crawl job (authenticated)' })
  @ApiResponse({ status: 201, description: 'Crawl job started successfully' })
  @ApiResponse({ status: 400, description: 'Invalid URL or options' })
  async createAuthenticatedCrawl(
    @Body() createCrawlDto: CreateCrawlDto,
    @GetUser() user: any,
  ) {
    return this.crawlService.createCrawl(createCrawlDto, user.userId);
  }

  @Public()
  @Get('status/:jobId')
  @ApiOperation({ summary: 'Get crawl job status' })
  @ApiResponse({ status: 200, description: 'Job status retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Job not found' })
  async getCrawlStatus(@Param('jobId') jobId: string) {
    return this.crawlService.getCrawlStatus(jobId);
  }
}
