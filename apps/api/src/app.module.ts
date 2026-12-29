import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { DevicesModule } from './devices/devices.module.js';
import { GroupsModule } from './groups/groups.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { TelemetryModule } from './telemetry/telemetry.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, GroupsModule, DevicesModule, TelemetryModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
