import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [UsersController],
})
export class UsersModule {}
