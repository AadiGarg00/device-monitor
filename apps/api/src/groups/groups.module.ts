import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module.js';
import { GroupsController } from './groups.controller.js';
import { GroupsService } from './groups.service.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [GroupsController],
  providers: [GroupsService],
})
export class GroupsModule {}
