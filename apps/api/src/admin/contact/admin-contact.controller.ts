import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea } from '../staff-roles.guard.js';
import { AdminContactService } from './admin-contact.service.js';
import { ListContactMessagesDto, SetContactStatusDto } from './dto.js';

@ApiTags('admin')
@AdminArea()
@Controller('admin/contact-messages')
export class AdminContactController {
  constructor(private readonly contact: AdminContactService) {}

  @Get()
  @ApiOperation({ summary: 'Mensajes del formulario de contacto del sitio y de atención al cliente' })
  list(@Query() q: ListContactMessagesDto) {
    return this.contact.list(q);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Marcar un mensaje como atendido o como nuevo' })
  setStatus(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: SetContactStatusDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.contact.setStatus(id, dto, a.staffId, clientIp(req));
  }
}
