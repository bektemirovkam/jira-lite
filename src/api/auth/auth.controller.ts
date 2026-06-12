import { Body, Controller, Post } from '@nestjs/common';
import { AuthService, LoginResponse, TokensResponse } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
  public constructor(private readonly authService: AuthService) {}

  @Post('login')
  public login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  public refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<TokensResponse> {
    return this.authService.refresh(refreshTokenDto);
  }
}
