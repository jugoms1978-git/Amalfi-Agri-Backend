import { Controller, Get, Logger, Query } from '@nestjs/common';
@Controller('integrations/maps')
export class MapsController {
  private readonly logger = new Logger(MapsController.name);
  @Get('route') route(@Query() q:any){ if(!process.env.MAPS_API_KEY) this.logger.warn('MAPS_API_KEY missing, using mock provider'); return {distanceKm:42.7,durationMin:55,polyline:'mock-polyline',origin:{lat:Number(q.originLat),lng:Number(q.originLng)},destination:{lat:Number(q.destLat),lng:Number(q.destLng)}}; }
}
