import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';

export interface DeviceRequest extends Request {
  deviceId?: string;
}

@Injectable()
export class DeviceGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<DeviceRequest>();
    const id = String(request.headers['x-device-id'] ?? '');
    const secret = String(request.headers['x-device-secret'] ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(id) || !secret) throw new UnauthorizedException();

    const device = await this.prisma.device.findUnique({ where: { id } });
    if (!device || device.revokedAt) throw new UnauthorizedException();

    const given = createHash('sha256').update(secret).digest();
    if (!timingSafeEqual(given, Buffer.from(device.secretHash, 'hex'))) {
      throw new UnauthorizedException();
    }

    request.deviceId = device.id;
    return true;
  }
}
