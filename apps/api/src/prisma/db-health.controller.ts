import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

@Controller('health')
export class DbHealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('db')
  async check() {
    const users = await this.prisma.user.count();
    return { database: 'ok', users };
  }
}
