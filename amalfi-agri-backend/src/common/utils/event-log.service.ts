import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';

@Injectable()
export class EventLogService {
  constructor(private readonly prisma: PrismaService) {}
  async log(data: { tenantId: string; type: string; entityType: string; entityId: string; payload: any; actorUserId?: string; deviceId?: string; occurredAt?: Date; idempotencyKey?: string; }) {
    return this.prisma.eventLog.create({ data: { ...data, occurredAt: data.occurredAt ?? new Date(), idempotencyKey: data.idempotencyKey ?? crypto.randomUUID() } });
  }
}
