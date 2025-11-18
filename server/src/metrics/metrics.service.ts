import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSystemMetrics() {
    const [
      totalUsers,
      totalSitemaps,
      completedSitemaps,
      failedSitemaps,
      activeJobs,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.sitemap.count(),
      this.prisma.sitemap.count({ where: { status: 'COMPLETED' } }),
      this.prisma.sitemap.count({ where: { status: 'FAILED' } }),
      this.prisma.crawlJob.count({ where: { status: 'PROCESSING' } }),
    ]);

    return {
      users: {
        total: totalUsers,
      },
      sitemaps: {
        total: totalSitemaps,
        completed: completedSitemaps,
        failed: failedSitemaps,
        successRate: totalSitemaps > 0 ? (completedSitemaps / totalSitemaps) * 100 : 0,
      },
      jobs: {
        active: activeJobs,
      },
      system: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage(),
      },
    };
  }

  async getUserMetrics(userId: string) {
    const [
      userSitemaps,
      completedSitemaps,
      failedSitemaps,
      activeJobs,
    ] = await Promise.all([
      this.prisma.sitemap.count({ where: { userId } }),
      this.prisma.sitemap.count({ where: { userId, status: 'COMPLETED' } }),
      this.prisma.sitemap.count({ where: { userId, status: 'FAILED' } }),
      this.prisma.crawlJob.count({
        where: {
          sitemap: { userId },
          status: 'PROCESSING',
        },
      }),
    ]);

    return {
      sitemaps: {
        total: userSitemaps,
        completed: completedSitemaps,
        failed: failedSitemaps,
        successRate: userSitemaps > 0 ? (completedSitemaps / userSitemaps) * 100 : 0,
      },
      jobs: {
        active: activeJobs,
      },
    };
  }
}
