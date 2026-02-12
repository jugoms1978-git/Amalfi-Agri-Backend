import { Body, Controller, Get, Param, Patch, Post, UnprocessableEntityException, UseGuards } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { EventLogService } from '../../common/utils/event-log.service';
import { AuditService } from '../audit/audit.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private readonly prisma: PrismaService, private readonly events: EventLogService, private readonly audit: AuditService) {}
  @Get('farms/:farmId/inventory/lots') listLots(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string){ return this.prisma.inventoryLot.findMany({where:{tenantId:u.tenantId,farmId,deletedAt:null}}); }
  @Post('farms/:farmId/inventory/lots') createLot(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Body() dto:any){ return this.prisma.inventoryLot.create({data:{tenantId:u.tenantId,farmId,...dto}}); }
  @Patch('inventory/lots/:id') patchLot(@Param('id') id:string,@Body() dto:any){ return this.prisma.inventoryLot.update({where:{id},data:dto}); }

  @Post('farms/:farmId/inventory/movements') async move(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Body() dto:any){
    return this.prisma.$transaction(async (tx)=>{
      const lot = await tx.inventoryLot.findFirst({where:{id:dto.lotId,tenantId:u.tenantId}});
      if(!lot) throw new UnprocessableEntityException({errorCode:'LOT_NOT_FOUND',message:'Lot not found'});
      const qty = Number(dto.quantity);
      const current = Number(lot.quantity);
      const next = dto.type==='IN'?current+qty:dto.type==='OUT'?current-qty:qty;
      if(next<0) throw new UnprocessableEntityException({errorCode:'STOCK_INSUFFICIENT',message:'Insufficient stock'});
      await tx.inventoryLot.update({where:{id:lot.id},data:{quantity:new Prisma.Decimal(next)}});
      const movement = await tx.inventoryMovement.create({data:{tenantId:u.tenantId,farmId,lotId:lot.id,type:dto.type,quantity:new Prisma.Decimal(qty),reason:dto.reason,relatedFieldOpId:dto.relatedFieldOpId,occurredAt:new Date(dto.occurredAt??Date.now()),createdBy:u.sub}});
      await this.events.log({tenantId:u.tenantId,type:'inventory.movement.created',entityType:'InventoryMovement',entityId:movement.id,payload:movement as any,actorUserId:u.sub});
      await this.audit.log(u.tenantId,u.sub,'create','inventory.movement',movement.id,movement);
      return movement;
    });
  }
  @Get('farms/:farmId/inventory/movements') listMov(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string){ return this.prisma.inventoryMovement.findMany({where:{tenantId:u.tenantId,farmId},orderBy:{createdAt:'desc'}}); }
}
