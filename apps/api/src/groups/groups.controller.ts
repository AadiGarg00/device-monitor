import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/auth.guard.js';
import { CreateGroupDto, JoinGroupDto } from './groups.dto.js';
import { GroupsService } from './groups.service.js';

const validate = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true });

@Controller('api/groups')
@UseGuards(AuthGuard)
export class GroupsController {
  constructor(private readonly groups: GroupsService) {}

  @Post()
  create(@Req() req: AuthRequest, @Body(validate) dto: CreateGroupDto) {
    return this.groups.create(req.userId!, dto.name);
  }

  @Post('join')
  join(@Req() req: AuthRequest, @Body(validate) dto: JoinGroupDto) {
    return this.groups.join(req.userId!, dto.code, {
      name: dto.deviceName,
      os: dto.os,
      model: dto.model,
    });
  }

  @Post(':id/invitations')
  invite(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.groups.invite(id, req.userId!);
  }

  @Get(':id/members')
  members(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.groups.members(id, req.userId!);
  }
}
