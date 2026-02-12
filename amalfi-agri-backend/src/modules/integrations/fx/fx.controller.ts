import { Controller, Get, Logger, Query } from '@nestjs/common';
@Controller('integrations/fx')
export class FxController {
  private readonly logger = new Logger(FxController.name);
  @Get('rate') rate(@Query() q:any){ if(!process.env.FX_API_KEY) this.logger.warn('FX_API_KEY missing, using mock provider'); return {base:q.base??'USD',quote:q.quote??'BRL',rate:5.12,timestamp:new Date().toISOString()}; }
}
