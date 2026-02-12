import { Module } from '@nestjs/common';
import { FieldOpsController } from './field-ops.controller';
@Module({controllers:[FieldOpsController]}) export class FieldOpsModule{}
