import { Controller, Post, Body, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from 'src/helpers/public.decorator';
import { LoginDto } from './dto/LoginDto';
import { CurrentUser } from 'src/helpers/current-user.decorator';
import type { TokenPayload } from './auth.service';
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
  // Público: el access token ya puede haber expirado. El refresh token se valida en el servicio.
  @Public()
  @Post('refresh')
  refresh(@Body('refreshToken') token: string) {
    return this.authService.refresh(token);
  }

  @ApiOperation({ summary: 'Cerrar sesión del usuario' })
  @Patch('logout')
  logout(@CurrentUser() user: TokenPayload) {
    // El usuario sale del token, no de la URL: así nadie cierra la sesión de otra persona.
    return this.authService.logout(user.userId);
  }
}
