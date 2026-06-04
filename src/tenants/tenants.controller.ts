import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CreateTenantsDto } from './dto/create-tenants.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { FilterTenantsDto } from './dto/filter-tenant.dto';
import { Roles } from 'src/helpers/roles.decorator';
import { RoleEnum } from 'src/users/enums/role-enum';
import { CurrentUser } from 'src/helpers/current-user.decorator';

@ApiTags('Tenants')
@ApiBearerAuth()
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantService: TenantsService) {}

  @Post()
  @Roles(RoleEnum.TEMPORAL)
  @ApiOperation({ summary: 'Crear un nuevo tenant' })
  @ApiResponse({ status: 201, description: 'Tenant creado correctamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async create(@Body() createTenantDto: CreateTenantsDto, @CurrentUser() user: any) {
    return await this.tenantService.create(createTenantDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los tenants con paginación y filtros' })
  @ApiResponse({ status: 200, description: 'Lista de tenants' })
  findAll(@Query() paginationDto: PaginationDto, @Query() filter: FilterTenantsDto) {
    return this.tenantService.findAll(paginationDto, filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un tenant por ID' })
  @ApiParam({ name: 'id', description: 'ID del tenant' })
  @ApiResponse({ status: 200, description: 'Tenant encontrado' })
  @ApiResponse({ status: 404, description: 'Tenant no encontrado' })
  findOne(@Param('id') id: string) {
    return this.tenantService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar nombre o logo de un tenant' })
  @ApiParam({ name: 'id', description: 'ID del tenant' })
  @ApiResponse({ status: 200, description: 'Tenant actualizado' })
  @ApiResponse({ status: 404, description: 'Tenant no encontrado' })
  update(@Param('id') id: string, @Body() updateTenantDto: { name?: string; logo?: string }) {
    return this.tenantService.update(+id, updateTenantDto);
  }

  @Patch(':id/remove')
  @ApiOperation({ summary: 'Soft delete — desactiva el tenant sin eliminarlo' })
  @ApiParam({ name: 'id', description: 'ID del tenant' })
  @ApiResponse({ status: 200, description: 'Tenant desactivado' })
  remove(@Param('id') id: string) {
    return this.tenantService.remove(+id);
  }

  @Patch(':id/restore')
  @ApiOperation({ summary: 'Restaurar un tenant desactivado' })
  @ApiParam({ name: 'id', description: 'ID del tenant' })
  @ApiResponse({ status: 200, description: 'Tenant restaurado' })
  restore(@Param('id') id: string) {
    return this.tenantService.restore(+id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar permanentemente un tenant' })
  @ApiParam({ name: 'id', description: 'ID del tenant' })
  @ApiResponse({ status: 200, description: 'Tenant eliminado permanentemente' })
  @ApiResponse({ status: 404, description: 'Tenant no encontrado' })
  delete(@Param('id') id: string) {
    return this.tenantService.delete(+id);
  }
}
