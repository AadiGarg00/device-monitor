import { Body, Controller, Get, NotFoundException, ParseUUIDPipe, Post, Query, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AddDeviceDto } from './devices.dto.js';

const validate = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true });

@Controller('api/devices')
@UseGuards(AuthGuard)
export class DevicesController {
  constructor(private readonly prisma: PrismaService) {}

  private async membership(groupId: string, userId: string) {
    const member = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
    if (!member) throw new NotFoundException('Group not found');
    return member;
  }

  @Post()
  async add(@Req() req: AuthRequest, @Body(validate) dto: AddDeviceDto) {
    const userId = req.userId!;
    await this.membership(dto.groupId, userId);

    const secret = randomBytes(32).toString('hex');
    const device = await this.prisma.device.create({
      data: {
        groupId: dto.groupId,
        userId,
        name: dto.name,
        os: dto.os,
        model: dto.model,
        secretHash: createHash('sha256').update(secret).digest('hex'),
      },
    });
    return { deviceId: device.id, secret };
  }

  @Get()
  async list(@Req() req: AuthRequest, @Query('groupId', ParseUUIDPipe) groupId: string) {
    const userId = req.userId!;
    const member = await this.membership(groupId, userId);

    return this.prisma.device.findMany({
      where: { groupId, ...(member.role === 'ADMIN' ? {} : { userId }) },
      select: {
        id: true,
        name: true,
        os: true,
        model: true,
        lastSeenAt: true,
        revokedAt: true,
        user: { select: { name: true } },
      },
    });
  }
}
