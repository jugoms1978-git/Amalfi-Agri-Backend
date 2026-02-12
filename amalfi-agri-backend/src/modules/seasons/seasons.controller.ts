import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class SeasonsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('farms/:farmId/seasons') list(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string){ return this.prisma.season.findMany({where:{tenantId:u.tenantId,farmId,deletedAt:null}}); }
  @Post('farms/:farmId/seasons') create(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Body() dto:any){ return this.prisma.season.create({data:{tenantId:u.tenantId,farmId,startDate:new Date(dto.startDate),endDate:new Date(dto.endDate),name:dto.name}}); }
  @Get('seasons/:id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.season.findFirst({where:{id,tenantId:u.tenantId,deletedAt:null}}); }
  @Patch('seasons/:id') patch(@CurrentUser() u:JwtUser,@Param('id') id:string,@Body() dto:any){ return this.prisma.season.update({where:{id},data:{...dto,startDate:dto.startDate?new Date(dto.startDate):undefined,endDate:dto.endDate?new Date(dto.endDate):undefined}}); }
  @Delete('seasons/:id') del(@Param('id') id:string){ return this.prisma.season.update({where:{id},data:{deletedAt:new Date()}}); }
}
