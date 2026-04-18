import { Controller, Post, Body, HttpCode, HttpStatus, Req, Query, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from 'src/helpers/public.decorator';
import { LoginDto } from './dto/LoginDto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post()
  login(@Body() createAuthDto: LoginDto) {
    return this.authService.login(createAuthDto);
  }

  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
      },
      required: ['refreshToken'],
    },
  })
  @Post('refresh')
  refresh(@Body('refreshToken') token: string) {
    return this.authService.refresh(token);
  }

  @ApiOperation({ summary: 'Cerrar sesión del usuario' })
  @ApiQuery({ name: 'userId', type: 'string', description: 'ID del usuario' })
  @Patch('logout')
  logout(@Query('userId') userId: string) {
    return this.authService.logout(userId);
  }
}
