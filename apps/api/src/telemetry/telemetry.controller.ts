import { Body, Controller, ForbiddenException, Get, HttpCode, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RealtimeGateway } from '../realtime/realtime.gateway.js';
import { DeviceGuard } from './device.guard.js';
import type { DeviceRequest } from './device.guard.js';
import { TelemetryDto } from './telemetry.dto.js';

const validate = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true });

@Controller('api')
export class TelemetryController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Post('telemetry')
  @HttpCode(202)
  @UseGuards(DeviceGuard)
  async receive(@Req() req: DeviceRequest, @Body(validate) dto: TelemetryDto) {
    const deviceId = req.deviceId!;
    const device = await this.prisma.device.findUniqueOrThrow({ where: { id: deviceId } });
    if (device.sharingPaused) throw new ForbiddenException('Sharing is paused');

    const { latitude, longitude, accuracy, battery, charging } = dto;

    await this.prisma.$transaction([
      this.prisma.deviceLocation.create({ data: { deviceId, latitude, longitude, accuracy } }),
      this.prisma.deviceTelemetry.upsert({
        where: { deviceId },
        create: { deviceId, battery, charging },
        update: { battery, charging },
      }),
      this.prisma.device.update({ where: { id: deviceId }, data: { lastSeenAt: new Date() } }),
    ]);

    this.realtime.emitDeviceUpdate(device.groupId, {
      deviceId,
      latitude,
      longitude,
      battery,
      charging,
      lastSeenAt: new Date().toISOString(),
    });

    return { received: true };
  }

  @Get('devices/:id/latest')
  @UseGuards(AuthGuard)
  async latest(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    const userId = req.userId!;
    const device = await this.prisma.device.findUnique({ where: { id } });
    if (!device) throw new NotFoundException();

    const member = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId: device.groupId, userId } },
    });
    if (!member || (member.role !== 'ADMIN' && device.userId !== userId)) {
      throw new NotFoundException();
    }

    return {
      name: device.name,
      lastSeenAt: device.lastSeenAt,
      sharingPaused: device.sharingPaused,
      location: await this.prisma.deviceLocation.findFirst({
        where: { deviceId: id },
        orderBy: { recordedAt: 'desc' },
      }),
      telemetry: await this.prisma.deviceTelemetry.findUnique({ where: { deviceId: id } }),
    };
  }

  @Patch('devices/:id/sharing')
  @UseGuards(AuthGuard)
  async sharing(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('paused') paused: unknown,
  ) {
    if (typeof paused !== 'boolean') {
      throw new ForbiddenException('paused must be true or false');
    }
    const result = await this.prisma.device.updateMany({
      where: { id, userId: req.userId! },
      data: { sharingPaused: paused },
    });
    if (result.count === 0) throw new NotFoundException();
    return { sharingPaused: paused };
  }
}
