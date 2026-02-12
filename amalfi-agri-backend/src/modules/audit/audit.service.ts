import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(tenantId: string, actorUserId: string, action: string, resource: string, resourceId: string, meta: any = {}) {
    await this.prisma.auditEvent.create({ data: { tenantId, actorUserId, action, resource, resourceId, meta } });
  }

  list(tenantId: string, query: any) {
    return this.prisma.auditEvent.findMany({ where: { tenantId, actorUserId: query.actorUserId, resource: query.resource, createdAt: { gte: query.from ? new Date(query.from) : undefined, lte: query.to ? new Date(query.to) : undefined } }, orderBy: { createdAt: 'desc' } });
  }
}
