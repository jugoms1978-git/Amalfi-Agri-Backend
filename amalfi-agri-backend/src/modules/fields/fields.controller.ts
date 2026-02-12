import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class FieldsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('farms/:farmId/fields') list(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string){ return this.prisma.field.findMany({where:{tenantId:u.tenantId,farmId,deletedAt:null}}); }
  @Post('farms/:farmId/fields') create(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Body() dto:any){ return this.prisma.field.create({data:{tenantId:u.tenantId,farmId,...dto}}); }
  @Get('fields/:id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.field.findFirst({where:{id,tenantId:u.tenantId,deletedAt:null}}); }
  @Patch('fields/:id') patch(@CurrentUser() u:JwtUser,@Param('id') id:string,@Body() dto:any){ return this.prisma.field.update({where:{id},data:{...dto,tenantId:u.tenantId}}); }
  @Delete('fields/:id') del(@Param('id') id:string){ return this.prisma.field.update({where:{id},data:{deletedAt:new Date()}}); }
}
