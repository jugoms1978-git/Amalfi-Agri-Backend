import { Controller, Get, Logger, Query } from '@nestjs/common';

@Controller('integrations/weather')
export class WeatherController {
  private readonly logger = new Logger(WeatherController.name);
  @Get('forecast') forecast(@Query() q:any){
    if(!process.env.WEATHER_API_KEY) this.logger.warn('WEATHER_API_KEY missing, using mock provider');
    return {lat:Number(q.lat),lng:Number(q.lng),days:Number(q.days??7),forecast:[{day:1,tempMin:18,tempMax:28,rainChance:0.35}]};
  }
}
