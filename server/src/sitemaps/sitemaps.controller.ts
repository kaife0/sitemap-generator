import {
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SitemapService } from './sitemap.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('sitemaps')
@Controller('sitemaps')
export class SitemapsController {
  constructor(private readonly sitemapService: SitemapService) {}

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get sitemap metadata' })
  @ApiResponse({ status: 200, description: 'Sitemap metadata retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Sitemap not found' })
  async getSitemap(@Param('id') id: string) {
    const sitemap = await this.sitemapService.getSitemap(id);
    if (!sitemap) {
      throw new NotFoundException('Sitemap not found');
    }
    return sitemap;
  }

  @Public()
  @Get(':id/download')
  @ApiOperation({ summary: 'Get sitemap download URL' })
  @ApiResponse({ status: 200, description: 'Download URL generated successfully' })
  @ApiResponse({ status: 404, description: 'Sitemap not found' })
  async getDownloadUrl(@Param('id') id: string) {
    const downloadUrl = await this.sitemapService.getDownloadUrl(id);
    if (!downloadUrl) {
      throw new NotFoundException('Sitemap not found or not ready');
    }
    return { downloadUrl };
  }

  @Public()
  @Get(':id/xml')
  @ApiOperation({ summary: 'Get sitemap XML content' })
  @ApiResponse({ status: 200, description: 'Sitemap XML content' })
  @ApiResponse({ status: 404, description: 'Sitemap not found' })
  async getSitemapXml(@Param('id') id: string) {
    const xml = await this.sitemapService.getSitemapXml(id);
    if (!xml) {
      throw new NotFoundException('Sitemap not found or not ready');
    }
    return xml;
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/submit-google')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit sitemap to Google Search Console' })
  @ApiResponse({ status: 200, description: 'Sitemap submitted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid sitemap or submission failed' })
  async submitToGoogle(
    @Param('id') id: string,
    @GetUser() user: any,
  ) {
    const result = await this.sitemapService.submitToGoogle(id, user.userId);
    if (!result.success) {
      throw new BadRequestException(result.error);
    }
    return result;
  }
}
