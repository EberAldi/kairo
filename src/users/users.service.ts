import { ConflictException, Injectable } from '@nestjs/common';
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
    const { email, password, key } = createUserDto;
    const existe = await this.findOneByKey(key);

    if (existe) {
      // Reintento de la misma petición: mismo correo y misma contraseña. Si no, la key es de otra persona.
      const mismoRegistro =
        existe.email === email && (await bcrypt.compare(password, existe.password));
      if (!mismoRegistro) throw new ConflictException('Esa key ya se usó en otro registro');
      return { user: this.sinPassword(existe), token: await this.tokenTemporal(existe) };
    }

    if (await this.userRepo.exists({ where: { email } })) {
      throw new ConflictException('El correo ya está registrado');
    }

    const saved = await this.userRepo.save(
      this.userRepo.create({
        email,
        password: await bcrypt.hash(password, 10),
        role_name: RoleEnum.TEMPORAL,
        key,
      }),
    );
    return { user: this.sinPassword(saved), token: await this.tokenTemporal(saved) };
  }

  private sinPassword(user: User) {
    const resto: Partial<User> = { ...user };
    delete resto.password;
    return resto;
  }

  private tokenTemporal(user: User) {
    const payload = { userId: `${user.id}`, role: RoleEnum.TEMPORAL, tenant: null };
    return this.jwtService.signAsync(payload, {
      secret: this.config.get('JWT_SECRET'),
      expiresIn: this.config.get('JWT_EXPIRES_IN'),
    });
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
