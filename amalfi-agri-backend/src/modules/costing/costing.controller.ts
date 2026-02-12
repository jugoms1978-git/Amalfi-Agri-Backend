import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../db/prisma.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class CostingController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('farms/:farmId/costs') list(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Query() q:any){ return this.prisma.costEntry.findMany({where:{tenantId:u.tenantId,farmId,seasonId:q.seasonId,fieldId:q.fieldId,scope:q.scope}}); }
  @Post('farms/:farmId/costs') create(@CurrentUser() u: JwtUser,@Param('farmId') farmId:string,@Body() dto:any){ return this.prisma.costEntry.create({data:{tenantId:u.tenantId,farmId,...dto,amount:new Prisma.Decimal(dto.amount),occurredAt:new Date(dto.occurredAt),createdBy:u.sub}}); }
  @Get('costs/:id') get(@CurrentUser() u: JwtUser,@Param('id') id:string){ return this.prisma.costEntry.findFirst({where:{tenantId:u.tenantId,id}}); }
  @Delete('costs/:id') del(@Param('id') id:string){ return this.prisma.costEntry.delete({where:{id}}); }

  @Get('reports/costs/summary') async summary(@CurrentUser() u: JwtUser, @Query() q:any) {
    const costs = await this.prisma.costEntry.findMany({where:{tenantId:u.tenantId,farmId:q.farmId,seasonId:q.seasonId}});
    const fields = await this.prisma.field.findMany({where:{tenantId:u.tenantId,farmId:q.farmId,deletedAt:null}});
    const map:any = {};
    for (const c of costs) {
      const key = c.fieldId ?? 'unassigned';
      map[key] ??= { fieldId: key, totalCost: 0, costPerHa: null, breakdown: {} as any };
      map[key].totalCost += Number(c.amount);
      map[key].breakdown[c.category] = (map[key].breakdown[c.category] || 0) + Number(c.amount);
    }
    for (const item of Object.values<any>(map)) {
      const f = fields.find((x) => x.id === item.fieldId);
      item.costPerHa = f ? item.totalCost / Number(f.areaHa) : null;
    }
    return { totalCost: costs.reduce((a,c)=>a+Number(c.amount),0), byField: Object.values(map) };
  }
}
