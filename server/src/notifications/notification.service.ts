import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  async sendJobNotification(jobId: string, type: 'start' | 'complete' | 'error', data?: any) {
    // In a real application, this would integrate with email/SMS/push notification services
    console.log(`Notification: Job ${jobId} ${type}`, data);
    
    // Store notification in database for future reference
    await this.prisma.notification.create({
      data: {
        jobId,
        type,
        data: data || {},
        createdAt: new Date(),
      },
    });
  }

  async getUserNotifications(userId: string, limit = 10) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
