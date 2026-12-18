import { Injectable } from '@nestjs/common';
import type { HealthResponse } from '@security-check/shared';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  async getHealth(): Promise<HealthResponse> {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      status: 'ok',
      service: 'api',
      timestamp: new Date().toISOString(),
      database: 'up',
    };
  }
}
