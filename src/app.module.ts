import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { SalesModule } from './sales/sales.module';
import { SalesDetailsModule } from './sales_details/sales_details.module';
import { PaymentsModule } from './payments/payments.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './helpers/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { PlansModule } from './plans/plans.module';
import { LogUsersModule } from './log-users/log-users.module';
import { RolesModule } from './roles/roles.module';
import { RolesGuard } from './helpers/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        synchronize: true,
        logging: true,
        autoLoadEntities: true,
      }),
    }),

    TenantsModule,

    UsersModule,

    ProductsModule,

    SalesModule,

    SalesDetailsModule,

    PaymentsModule,

    AuthModule,

    PlansModule,

    LogUsersModule,

    RolesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
