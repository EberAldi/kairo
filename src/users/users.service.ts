import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { RoleEnum } from './enums/role-enum';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}
  async create(createUserDto: CreateUserDto) {
    const existe = await this.findOneByKey(createUserDto.key);
    if (existe == undefined) {
      const stored = await bcrypt.hash(createUserDto.password, 10);
      const newUser = this.userRepo.create({
        email: createUserDto.email,
        password: stored,
        role_name: RoleEnum.TEMPORAL,
        key: createUserDto.key,
      });
      const saved = await this.userRepo.save(newUser);
      const payload = { userId: `${saved.id}`, role: RoleEnum.TEMPORAL, tenant: null };
      const token = await this.jwtService.signAsync(payload, {
        secret: this.config.get('JWT_SECRET'),
        expiresIn: this.config.get('JWT_EXPIRES_IN'),
      });

      saved.password = '';
      return { user: saved, token };
    }
    return existe;
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  async findOneByKey(key: string): Promise<User | undefined> {
    const idempotencia = await this.userRepo.findOne({
      where: { key },
    });
    if (!idempotencia) return undefined;
    return idempotencia;
  }
  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
