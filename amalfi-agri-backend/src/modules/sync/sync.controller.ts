import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('push')
  async push(@CurrentUser() u: JwtUser, @Body() dto: any) {
    const ack: any[] = [];
    for (const event of dto.events || []) {
      const found = await this.prisma.eventLog.findUnique({ where: { tenantId_idempotencyKey: { tenantId: u.tenantId, idempotencyKey: event.eventId } } });
      if (found) { ack.push({ eventId: event.eventId, status: 'duplicate' }); continue; }
      await this.applyEvent(u, dto.deviceId, event);
      ack.push({ eventId: event.eventId, status: 'applied' });
    }
    return { ack };
  }

  @Post('pull')
  async pull(@CurrentUser() u: JwtUser, @Body() dto: any) {
    const events = await this.prisma.eventLog.findMany({ where: { tenantId: u.tenantId, receivedAt: { gt: new Date(dto.since) } }, orderBy: { receivedAt: 'asc' }, take: 500 });
    return { events, serverTime: new Date().toISOString() };
  }

  private async applyEvent(u: JwtUser, deviceId: string, event: any) {
    switch (event.type) {
      case 'fieldop.created':
        await this.prisma.fieldOperation.upsert({ where: { id: event.entityId }, update: {}, create: { id: event.entityId, tenantId: u.tenantId, ...event.payload, occurredAt: new Date(event.payload.occurredAt), createdBy: u.sub } });
        break;
      case 'fieldop.input.used':
        await this.prisma.fieldOpInputUsage.create({ data: { id: event.entityId, tenantId: u.tenantId, ...event.payload, quantity: new Prisma.Decimal(event.payload.quantity) } });
        break;
      case 'inventory.movement.created':
        await this.prisma.inventoryMovement.create({ data: { id: event.entityId, tenantId: u.tenantId, ...event.payload, quantity: new Prisma.Decimal(event.payload.quantity), occurredAt: new Date(event.payload.occurredAt), createdBy: u.sub } });
        break;
      case 'cost.created':
        await this.prisma.costEntry.create({ data: { id: event.entityId, tenantId: u.tenantId, ...event.payload, amount: new Prisma.Decimal(event.payload.amount), occurredAt: new Date(event.payload.occurredAt), createdBy: u.sub } });
        break;
      case 'freightorder.created':
        await this.prisma.freightOrder.create({ data: { id: event.entityId, tenantId: u.tenantId, ...event.payload, plannedDate: new Date(event.payload.plannedDate), createdBy: u.sub } });
        break;
      case 'trip.location.updated':
        await this.prisma.freightTrip.update({ where: { id: event.entityId }, data: { lastLocation: event.payload.lastLocation } });
        break;
      default:
        break;
    }
    await this.prisma.eventLog.create({ data: { tenantId: u.tenantId, type: event.type, entityType: event.entityType, entityId: event.entityId, payload: event.payload, actorUserId: u.sub, deviceId, occurredAt: new Date(event.occurredAt), idempotencyKey: event.eventId } });
  }
}
