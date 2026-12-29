import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module.js';
import { TelemetryController } from './telemetry.controller.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [TelemetryController],
})
export class TelemetryModule {}
