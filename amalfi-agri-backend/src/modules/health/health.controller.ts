import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() ok() { return { status: 'ok', time: new Date().toISOString() }; }
  @Get('db') async db() { await this.prisma.$queryRaw`SELECT 1`; return { status: 'ok' }; }
}
