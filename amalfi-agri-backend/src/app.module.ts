import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { PrismaService } from './db/prisma.service';
import { AuthModule } from './modules/auth/auth.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { UsersModule } from './modules/users/users.module';
import { FarmsModule } from './modules/farms/farms.module';
import { FieldsModule } from './modules/fields/fields.module';
import { SeasonsModule } from './modules/seasons/seasons.module';
import { CropsModule } from './modules/crops/crops.module';
import { InputsModule } from './modules/inputs/inputs.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { FieldOpsModule } from './modules/field-ops/field-ops.module';
import { CostingModule } from './modules/costing/costing.module';
import { LogisticsModule } from './modules/logistics/logistics.module';
import { SalesModule } from './modules/sales/sales.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { SyncModule } from './modules/sync/sync.module';
import { AuditModule } from './modules/audit/audit.module';
import { HealthModule } from './modules/health/health.module';
import { EventLogService } from './common/utils/event-log.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, load: [configuration] }), AuthModule, TenantsModule, UsersModule, FarmsModule, FieldsModule, SeasonsModule, CropsModule, InputsModule, InventoryModule, FieldOpsModule, CostingModule, LogisticsModule, SalesModule, IntegrationsModule, SyncModule, AuditModule, HealthModule],
  providers: [PrismaService, EventLogService],
})
export class AppModule {}
