import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import { ApiConflictResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea, SuperadminOnly } from '../staff-roles.guard.js';
import { AdminCategoriesService } from './admin-categories.service.js';
import { CreateCategoryDto, UpdateCategoryDto } from './dto.js';

@ApiTags('admin categories')
@AdminArea()
@Controller('admin/categories')
export class AdminCategoriesController {
  constructor(private readonly categories: AdminCategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Lista global de categorías con cuántos productos activos y tiendas la usan' })
  list() {
    return this.categories.list();
  }

  @Post()
  @SuperadminOnly()
  @ApiOperation({ summary: 'Crear categoría (sin duplicados por mayúsculas, tildes o espacios)' })
  @ApiConflictResponse({ description: 'CATEGORY_EXISTS' })
  create(@Body() dto: CreateCategoryDto, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    return this.categories.create(dto, me.staffId, clientIp(req));
  }

  @Patch(':id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Renombrar, reordenar, activar o desactivar una categoría' })
  @ApiConflictResponse({ description: 'CATEGORY_EXISTS' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateCategoryDto, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    return this.categories.update(id, dto, me.staffId, clientIp(req));
  }

  @Delete(':id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Eliminar una categoría; las prendas que la usaban quedan sin categoría' })
  remove(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    return this.categories.remove(id, me.staffId, clientIp(req));
  }
}
