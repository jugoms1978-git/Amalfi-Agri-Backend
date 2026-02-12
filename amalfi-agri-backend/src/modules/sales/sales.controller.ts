import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class SalesController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('farms/:farmId/sales-contracts') list(@CurrentUser() u:JwtUser,@Param('farmId') farmId:string){ return this.prisma.salesContract.findMany({where:{tenantId:u.tenantId,farmId}}); }
  @Post('farms/:farmId/sales-contracts') create(@CurrentUser() u:JwtUser,@Param('farmId') farmId:string,@Body() dto:any){ return this.prisma.salesContract.create({data:{tenantId:u.tenantId,farmId,...dto,quantity:new Prisma.Decimal(dto.quantity),price:new Prisma.Decimal(dto.price),createdBy:u.sub}}); }
  @Get('sales-contracts/:id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.salesContract.findFirst({where:{tenantId:u.tenantId,id}}); }
  @Patch('sales-contracts/:id') patch(@Param('id') id:string,@Body() dto:any){ return this.prisma.salesContract.update({where:{id},data:dto}); }
  @Post('sales-contracts/:id/deliveries') createDelivery(@CurrentUser() u:JwtUser,@Param('id') id:string,@Body() dto:any){ return this.prisma.delivery.create({data:{tenantId:u.tenantId,salesContractId:id,deliveredQuantity:new Prisma.Decimal(dto.deliveredQuantity),unit:dto.unit,deliveredAt:new Date(dto.deliveredAt),notes:dto.notes}}); }
  @Get('sales-contracts/:id/deliveries') deliveries(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.delivery.findMany({where:{tenantId:u.tenantId,salesContractId:id}}); }
}
