import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ExecutionContext } from '@nestjs/common';

@Injectable()
export class RateLimitService {
  async getRateLimitInfo(context: ExecutionContext): Promise<{
    limit: number;
    remaining: number;
    reset: number;
  }> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    
    return {
      limit: parseInt(response.get('X-RateLimit-Limit') || '100'),
      remaining: parseInt(response.get('X-RateLimit-Remaining') || '99'),
      reset: parseInt(response.get('X-RateLimit-Reset') || '0'),
    };
  }
}
