import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from './audit.service';

@Controller('audit/events')
@UseGuards(JwtAuthGuard)
export class AuditController {
  constructor(private readonly service: AuditService) {}
  @Get()
  list(@CurrentUser() user: JwtUser, @Query() query: any) { return this.service.list(user.tenantId, query); }
}
