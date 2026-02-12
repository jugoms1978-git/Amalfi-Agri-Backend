import { Module } from '@nestjs/common';
import { WeatherController } from './weather/weather.controller';
import { FxController } from './fx/fx.controller';
import { MapsController } from './maps/maps.controller';
@Module({controllers:[WeatherController,FxController,MapsController]}) export class IntegrationsModule{}
