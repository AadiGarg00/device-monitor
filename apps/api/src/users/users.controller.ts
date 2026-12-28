import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('api/users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() request: AuthRequest) {
    return this.prisma.user.findUnique({
      where: { id: request.userId! },
      select: { id: true, name: true, email: true, createdAt: true },
    });
  }
}
