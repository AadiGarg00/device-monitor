import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module.js';
import { DevicesController } from './devices.controller.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [DevicesController],
})
export class DevicesModule {}
