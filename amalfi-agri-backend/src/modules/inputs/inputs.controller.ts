import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller('inputs')
@UseGuards(JwtAuthGuard)
export class InputsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() list(@CurrentUser() u: JwtUser){ return this.prisma.inputProduct.findMany({where:{tenantId:u.tenantId,deletedAt:null}}); }
  @Post() create(@CurrentUser() u: JwtUser,@Body() dto:any){ return this.prisma.inputProduct.create({data:{tenantId:u.tenantId,...dto}}); }
  @Get(':id') get(@CurrentUser() u:JwtUser,@Param('id') id:string){ return this.prisma.inputProduct.findFirst({where:{id,tenantId:u.tenantId,deletedAt:null}}); }
  @Patch(':id') patch(@Param('id') id:string,@Body() dto:any){ return this.prisma.inputProduct.update({where:{id},data:dto}); }
  @Delete(':id') del(@Param('id') id:string){ return this.prisma.inputProduct.update({where:{id},data:{deletedAt:new Date()}}); }
}
