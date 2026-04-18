import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Tenants } from 'src/tenants/entities/tenants.entity.ts';
import { LogUser } from 'src/log-users/entities/log_user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Tenants, LogUser])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [TypeOrmModule],
})
export class UsersModule {}
