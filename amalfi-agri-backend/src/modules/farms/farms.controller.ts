import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { toPagination } from '../../common/utils/pagination';

@Controller('farms')
@UseGuards(JwtAuthGuard)
export class FarmsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() async list(@CurrentUser() u: JwtUser, @Query() q: any) { const p=toPagination(q.page,q.pageSize); const [data,total]=await Promise.all([this.prisma.farm.findMany({where:{tenantId:u.tenantId,deletedAt:null},skip:p.skip,take:p.take}),this.prisma.farm.count({where:{tenantId:u.tenantId,deletedAt:null}})]); return {data,meta:{page:p.page,pageSize:p.pageSize,total}}; }
  @Post() create(@CurrentUser() u: JwtUser,@Body() dto:any){ return this.prisma.farm.create({data:{tenantId:u.tenantId,...dto}}); }
  @Get(':id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.farm.findFirst({where:{id,tenantId:u.tenantId,deletedAt:null}}); }
  @Patch(':id') patch(@CurrentUser() u:JwtUser,@Param('id') id:string,@Body() dto:any){ return this.prisma.farm.update({where:{id},data:{...dto,tenantId:u.tenantId}}); }
  @Delete(':id') del(@Param('id') id:string){ return this.prisma.farm.update({where:{id},data:{deletedAt:new Date()}}); }
}
