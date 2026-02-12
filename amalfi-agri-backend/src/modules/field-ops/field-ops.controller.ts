import { Body, Controller, Get, Param, Patch, Post, Query, UnprocessableEntityException, UseGuards } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { EventLogService } from '../../common/utils/event-log.service';
import { AuditService } from '../audit/audit.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class FieldOpsController {
  constructor(private readonly prisma: PrismaService, private readonly events: EventLogService, private readonly audit: AuditService) {}

  @Get('farms/:farmId/field-ops') list(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Query() q:any){
    return this.prisma.fieldOperation.findMany({where:{tenantId:u.tenantId,farmId,seasonId:q.seasonId,fieldId:q.fieldId,type:q.type,occurredAt:{gte:q.from?new Date(q.from):undefined,lte:q.to?new Date(q.to):undefined}}});
  }
  @Post('farms/:farmId/field-ops') async create(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Body() dto:any){
    const op = await this.prisma.fieldOperation.create({data:{tenantId:u.tenantId,farmId,fieldId:dto.fieldId,seasonId:dto.seasonId,type:dto.type,cropId:dto.cropId,occurredAt:new Date(dto.occurredAt),notes:dto.notes,createdBy:u.sub}});
    await this.events.log({tenantId:u.tenantId,type:'fieldop.created',entityType:'FieldOperation',entityId:op.id,payload:op as any,actorUserId:u.sub});
    await this.audit.log(u.tenantId,u.sub,'create','fieldop',op.id,op);
    return op;
  }
  @Get('field-ops/:id') get(@CurrentUser() u: JwtUser,@Param('id') id:string){ return this.prisma.fieldOperation.findFirst({where:{id,tenantId:u.tenantId}}); }
  @Patch('field-ops/:id') patch(@Param('id') id:string,@Body() dto:any){ return this.prisma.fieldOperation.update({where:{id},data:{...dto,occurredAt:dto.occurredAt?new Date(dto.occurredAt):undefined}}); }

  @Post('field-ops/:id/inputs') async addInput(@CurrentUser() u: JwtUser,@Param('id') fieldOpId:string,@Body() dto:any){
    return this.prisma.$transaction(async(tx)=>{
      const op = await tx.fieldOperation.findFirst({where:{id:fieldOpId,tenantId:u.tenantId}});
      if(!op) throw new UnprocessableEntityException({errorCode:'FIELD_OP_NOT_FOUND',message:'Field operation not found'});
      const lot = await tx.inventoryLot.findFirst({where:{id:dto.lotId,tenantId:u.tenantId}});
      if(!lot || Number(lot.quantity) < Number(dto.quantity)) throw new UnprocessableEntityException({errorCode:'STOCK_INSUFFICIENT',message:'Insufficient stock'});
      await tx.inventoryLot.update({where:{id:lot.id},data:{quantity:new Prisma.Decimal(Number(lot.quantity)-Number(dto.quantity))}});
      const usage = await tx.fieldOpInputUsage.create({data:{tenantId:u.tenantId,fieldOpId,lotId:dto.lotId,quantity:new Prisma.Decimal(dto.quantity),unit:dto.unit}});
      await tx.inventoryMovement.create({data:{tenantId:u.tenantId,farmId:op.farmId,lotId:dto.lotId,type:'OUT',quantity:new Prisma.Decimal(dto.quantity),reason:'Consumed in field op',relatedFieldOpId:fieldOpId,occurredAt:new Date(),createdBy:u.sub}});
      await tx.costEntry.create({data:{tenantId:u.tenantId,farmId:op.farmId,scope:'FIELD_OP',fieldOpId,fieldId:op.fieldId,seasonId:op.seasonId,category:'INPUT',amount:new Prisma.Decimal(dto.amount ?? 0),currency:dto.currency ?? 'USD',occurredAt:new Date(),createdBy:u.sub,notes:'Auto generated from input consumption'}});
      await this.events.log({tenantId:u.tenantId,type:'fieldop.input.used',entityType:'FieldOpInputUsage',entityId:usage.id,payload:usage as any,actorUserId:u.sub});
      await this.audit.log(u.tenantId,u.sub,'create','fieldop.input',usage.id,usage);
      return usage;
    });
  }
  @Get('field-ops/:id/inputs') listInputs(@CurrentUser() u: JwtUser,@Param('id') fieldOpId:string){ return this.prisma.fieldOpInputUsage.findMany({where:{tenantId:u.tenantId,fieldOpId}}); }
}
