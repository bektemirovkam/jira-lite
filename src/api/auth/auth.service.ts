import { PasswordService } from '@/common/security/password.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload, JwtTokenType } from './jwt-payload.interface';

type JwtExpiresIn = JwtSignOptions['expiresIn'];

interface AuthUser {
  readonly id: string;
  readonly email: string;
}

export interface TokensResponse {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface LoginResponse extends TokensResponse {
  readonly user: {
    readonly id: string;
    readonly login: string;
  };
}

@Injectable()
export class AuthService {
  public constructor(
    private readonly userService: UserService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async login(loginDto: LoginDto): Promise<LoginResponse> {
    const user = await this.userService.findByEmailWithPassword(loginDto.login);

    if (!user) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const isPasswordValid = await this.passwordService.verify(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    if (!this.passwordService.isHashed(user.password)) {
      const passwordHash = await this.passwordService.hash(loginDto.password);

      await this.userService.updatePassword(user.id, passwordHash);
    }

    return {
      ...(await this.issueTokens(user)),
      user: {
        id: user.id,
        login: user.email,
      },
    };
  }

  public async refresh(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<TokensResponse> {
    const payload = await this.verifyRefreshToken(refreshTokenDto.refreshToken);
    const user = await this.userService.findOne(payload.sub);

    if (!user || user.email !== payload.login) {
      throw new UnauthorizedException('Недействительный refresh token');
    }

    return this.issueTokens(user);
  }

  private async issueTokens(user: AuthUser): Promise<TokensResponse> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(this.createPayload(user, 'access'), {
        expiresIn: this.getAccessTokenExpiresIn(),
      }),
      this.jwtService.signAsync(this.createPayload(user, 'refresh'), {
        expiresIn: this.getRefreshTokenExpiresIn(),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private async verifyRefreshToken(refreshToken: string): Promise<JwtPayload> {
    const unauthorizedException = new UnauthorizedException(
      'Недействительный refresh token',
    );

    try {
      const payload =
        await this.jwtService.verifyAsync<JwtPayload>(refreshToken);

      if (payload.type === 'refresh') {
        return payload;
      }
    } catch {
      throw unauthorizedException;
    }

    throw unauthorizedException;
  }

  private createPayload(user: AuthUser, type: JwtTokenType): JwtPayload {
    return {
      sub: user.id,
      login: user.email,
      type,
    };
  }

  private getAccessTokenExpiresIn(): JwtExpiresIn {
    return (this.configService.get<string>('JWT_EXPIRES_IN') ??
      '15m') as JwtExpiresIn;
  }

  private getRefreshTokenExpiresIn(): JwtExpiresIn {
    return (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ??
      '7d') as JwtExpiresIn;
  }
}
