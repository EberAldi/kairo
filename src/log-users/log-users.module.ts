import { Module } from '@nestjs/common';
import { LogUsersService } from './log-users.service';
import { LogUsersController } from './log-users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogUser } from './entities/log_user.entity';
import { User } from 'src/users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LogUser, User])],
  controllers: [LogUsersController],
  providers: [LogUsersService],
  exports: [LogUsersService],
})
export class LogUsersModule {}
