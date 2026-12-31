import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const hash = (code: string) => createHash('sha256').update(code).digest('hex');

@Injectable()
export class GroupsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, name: string) {
    return this.prisma.group.create({
      data: { name, members: { create: { userId, role: 'ADMIN' } } },
    });
  }

  myGroups(userId: string) {
    return this.prisma.groupMember.findMany({
      where: { userId },
      select: { role: true, group: { select: { id: true, name: true, createdAt: true } } },
    });
  }

  async remove(groupId: string, userId: string) {
    await this.requireAdmin(groupId, userId);
    await this.prisma.group.delete({ where: { id: groupId } });
    return { deleted: true };
  }

  private async requireAdmin(groupId: string, userId: string) {
    const member = await this.prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
    if (!member) throw new NotFoundException('Group not found');
    if (member.role !== 'ADMIN') throw new ForbiddenException('Admins only');
  }

  async invite(groupId: string, userId: string) {
    await this.requireAdmin(groupId, userId);
    const code = randomBytes(5).toString('hex').toUpperCase();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await this.prisma.invitation.create({
      data: { groupId, codeHash: hash(code), expiresAt },
    });
    return { code, expiresAt };
  }

  async join(
    userId: string,
    code: string,
    device: { name: string; os: 'android' | 'ios' | 'windows'; model: string },
  ) {
    const codeHash = hash(code.toUpperCase());
    try {
      return await this.prisma.$transaction(async (tx) => {
        const invitation = await tx.invitation.findUnique({ where: { codeHash } });
        if (!invitation || invitation.expiresAt <= new Date()) {
          throw new BadRequestException('Invalid or expired code');
        }
        await tx.groupMember.create({ data: { groupId: invitation.groupId, userId } });

        const secret = randomBytes(32).toString('hex');
        const created = await tx.device.create({
          data: {
            groupId: invitation.groupId,
            userId,
            name: device.name,
            os: device.os,
            model: device.model,
            secretHash: createHash('sha256').update(secret).digest('hex'),
          },
        });

        return { groupId: invitation.groupId, deviceId: created.id, secret };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Already a member');
      }
      throw error;
    }
  }

  async members(groupId: string, userId: string) {
    await this.requireAdmin(groupId, userId);
    return this.prisma.groupMember.findMany({
      where: { groupId },
      select: { role: true, user: { select: { id: true, name: true, email: true } } },
    });
  }
}



