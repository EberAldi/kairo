import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTenantsDto } from './dto/create-tenants.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Tenants } from './entities/tenants.entity.ts';
import { EntityManager, Repository } from 'typeorm';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { FilterTenantsDto } from './dto/filter-tenant.dto';
import { PaginatedResponseDto } from 'src/common/dto/pagination-response.dto';
import { Plan } from 'src/plans/entities/plan.entity';
import { DataSource } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { RoleEnum } from 'src/users/enums/role-enum';
import { randomUUID } from 'crypto';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenants) private readonly tenantRepository: Repository<Tenants>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateTenantsDto, userId: string): Promise<Tenants> {
    const existe = await this.findByKey(dto.key);
    if (existe == undefined) {
      return await this.dataSource.transaction(async manager => {
        const tenant = manager.create(Tenants, {
          name: dto.name,
          plan: { id: dto.planId } as Plan,
          key: dto.key,
          uuid: randomUUID(),
        });
        const saved = await manager.save(tenant);
        if (!saved) throw new BadRequestException('Fallo al registrar el Tenant');
        await this.relationUser(saved, +userId, manager);
        return saved;
      });
    }
    // Reintento de la misma petición: solo se devuelve si el tenant es de quien lo pide.
    const owner = await this.dataSource.getRepository(User).findOne({
      where: { id: +userId },
      relations: ['tenant'],
    });
    if (owner?.tenant?.id !== existe.id) {
      throw new ConflictException('Esa key ya se usó en otro registro');
    }
    return existe;
  }

  async relationUser(tenant: Tenants, userId: number, manager: EntityManager) {
    const user = await manager.findOne(User, {
      where: { id: userId },
      relations: ['tenant'],
    });

    if (!user) throw new BadRequestException('Fallo al registrar el Tenant');
    if (user?.tenant)
      throw new BadRequestException('Un usuario solo puede ser Owner en una tenant');

    user.tenant = { id: tenant.id } as Tenants;
    user.role_name = RoleEnum.OWNER;

    await manager.save(User, user);
  }
  async findByKey(key: string): Promise<Tenants | undefined> {
    const idempotencia = await this.tenantRepository.findOne({
      where: { key },
    });
    if (!idempotencia) return undefined;
    return idempotencia;
  }
  async findAll(pagination: PaginationDto, filter: FilterTenantsDto) {
    const { page = 1, limit = 10 } = pagination;
    const qb = this.tenantRepository
      .createQueryBuilder('tenants')
      .leftJoinAndSelect('tenants.products', 'products');

    if (filter?.isActive != undefined) {
      qb.andWhere('tenants.isActive = :valor', { valor: filter.isActive });
    }
    if (filter?.name) {
      qb.andWhere('tenants.name ILIKE :tenant', { tenant: `%${filter.name}%` });
    }

    const [data, total] = await qb
      .orderBy('tenants.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return new PaginatedResponseDto(data, total, page, limit);
  }

  async findOne(id: number) {
    const tenant = await this.tenantRepository.findOneBy({ id });
    if (!tenant) {
      throw new NotFoundException('Tenant Dont Found');
    }
    return tenant;
  }

  async update(id: number, dto: { name?: string; logo?: string }) {
    const tenant = await this.tenantRepository.findOneBy({ id });
    if (!tenant) {
      throw new NotFoundException('Tenant Dont Found');
    }
    Object.assign(tenant, dto);
    return this.tenantRepository.save(tenant);
  }

  async delete(id: number) {
    const tenant = await this.tenantRepository.findOneBy({ id });
    if (!tenant) {
      throw new NotFoundException('Tenant Dont Found');
    }
    return this.tenantRepository.softRemove(tenant);
  }

  async remove(id: number) {
    const tenant = await this.tenantRepository.findOne({ where: { id: id, isActive: true } });
    if (!tenant) {
      throw new NotFoundException('Tenant Dont Found Or Its Already Remove');
    }
    tenant.isActive = false;
    return this.tenantRepository.save(tenant);
  }

  async restore(id: number) {
    const tenant = await this.tenantRepository.findOne({ where: { id: id, isActive: false } });
    if (!tenant) {
      throw new NotFoundException('Tenant Dont Found Or Its Already Active');
    }
    tenant.isActive = true;
    return this.tenantRepository.save(tenant);
  }
}
