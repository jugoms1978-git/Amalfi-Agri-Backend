import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class LogisticsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('farms/:farmId/freight-orders') list(@CurrentUser() u:JwtUser,@Param('farmId') farmId:string){ return this.prisma.freightOrder.findMany({where:{tenantId:u.tenantId,farmId}}); }
  @Post('farms/:farmId/freight-orders') create(@CurrentUser() u:JwtUser,@Param('farmId') farmId:string,@Body() dto:any){ return this.prisma.freightOrder.create({data:{tenantId:u.tenantId,farmId,...dto,plannedDate:new Date(dto.plannedDate),createdBy:u.sub}}); }
  @Get('freight-orders/:id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.freightOrder.findFirst({where:{tenantId:u.tenantId,id}}); }
  @Patch('freight-orders/:id') patch(@Param('id') id:string,@Body() dto:any){ return this.prisma.freightOrder.update({where:{id},data:dto}); }
  @Post('freight-orders/:id/assign') async assign(@CurrentUser() u:JwtUser,@Param('id') id:string,@Body() dto:any){
    await this.prisma.freightOrder.update({where:{id},data:{status:'ASSIGNED'}});
    return this.prisma.freightTrip.upsert({where:{id:dto.tripId??'new'},update:{driverUserId:dto.driverUserId,vehiclePlate:dto.vehiclePlate,status:'ASSIGNED'},create:{tenantId:u.tenantId,freightOrderId:id,driverUserId:dto.driverUserId,vehiclePlate:dto.vehiclePlate,status:'ASSIGNED'}} as any);
  }
  @Get('freight-orders/:id/trips') trips(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.freightTrip.findMany({where:{tenantId:u.tenantId,freightOrderId:id}}); }
  @Patch('trips/:id/status') status(@Param('id') id:string,@Body() dto:any){ return this.prisma.freightTrip.update({where:{id},data:{status:dto.status,startedAt:dto.status==='IN_TRANSIT'?new Date():undefined,endedAt:dto.status==='DELIVERED'?new Date():undefined}}); }
  @Post('trips/:id/location') location(@Param('id') id:string,@Body() dto:any){ return this.prisma.freightTrip.update({where:{id},data:{lastLocation:{lat:dto.lat,lng:dto.lng,timestamp:dto.timestamp??new Date().toISOString()}}}); }
}
