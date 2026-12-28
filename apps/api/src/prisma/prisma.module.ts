import { Module } from '@nestjs/common';
import { DbHealthController } from './db-health.controller.js';
import { PrismaService } from './prisma.service.js';

@Module({
  controllers: [DbHealthController],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
