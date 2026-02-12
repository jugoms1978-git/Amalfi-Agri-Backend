import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller('crops')
@UseGuards(JwtAuthGuard)
export class CropsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() list(@CurrentUser() u: JwtUser){ return this.prisma.crop.findMany({where:{tenantId:u.tenantId,deletedAt:null}}); }
  @Post() create(@CurrentUser() u: JwtUser,@Body() dto:any){ return this.prisma.crop.create({data:{tenantId:u.tenantId,...dto}}); }
  @Get(':id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.crop.findFirst({where:{id,tenantId:u.tenantId,deletedAt:null}}); }
  @Patch(':id') patch(@Param('id') id:string,@Body() dto:any){ return this.prisma.crop.update({where:{id},data:dto}); }
  @Delete(':id') del(@Param('id') id:string){ return this.prisma.crop.update({where:{id},data:{deletedAt:new Date()}}); }
}
